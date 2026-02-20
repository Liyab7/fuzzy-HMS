const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Visit = require('../models/Visit');
const Payment = require('../models/Payment');
const Invoice = require('../models/Invoice');
const User = require('../models/User');
const LabRequest = require('../models/LabRequest');
const Admission = require('../models/Admission');
const Consultation = require('../models/Consultation');
const { ApiResponse } = require('../utils/apiResponse');

const applyHospitalFilter = (req, filter = {}) => {
  if (req.user.role === 'HOSPITAL_ADMIN' && req.user.hospital) filter.hospital = req.user.hospital;
  return filter;
};

/**
 * Operational: Daily patient count
 * Query: startDate, endDate, hospitalId, groupBy (day|week|month)
 */
const getDailyPatientCount = async (req, res, next) => {
  try {
    const { startDate, endDate, hospitalId, groupBy = 'day' } = req.query;
    const filter = applyHospitalFilter(req, {});
    if (hospitalId) filter.hospital = hospitalId;
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();
    filter.arrivalTime = { $gte: start, $lte: end };

    const groupId =
      groupBy === 'month'
        ? { year: { $year: '$arrivalTime' }, month: { $month: '$arrivalTime' } }
        : groupBy === 'week'
          ? { year: { $year: '$arrivalTime' }, week: { $week: '$arrivalTime' } }
          : { date: { $dateToString: { format: '%Y-%m-%d', date: '$arrivalTime' } } };

    const data = await Visit.aggregate([
      { $match: filter },
      { $group: { _id: groupId, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);
    return ApiResponse.success(res, data);
  } catch (err) {
    next(err);
  }
};

/**
 * Operational: Waiting time report (arrival to consultation start)
 * Query: startDate, endDate, hospitalId, providerId
 */
const getWaitingTimeReport = async (req, res, next) => {
  try {
    const { startDate, endDate, hospitalId, providerId } = req.query;
    const filter = applyHospitalFilter(req, { consultationStartTime: { $exists: true, $ne: null } });
    if (hospitalId) filter.hospital = hospitalId;
    if (providerId) filter.provider = providerId;
    if (startDate) filter.arrivalTime = { ...filter.arrivalTime, $gte: new Date(startDate) };
    if (endDate) filter.arrivalTime = { ...filter.arrivalTime, $lte: new Date(endDate) };

    const visits = await Visit.find(filter)
      .select('arrivalTime consultationStartTime provider patient')
      .populate('provider', 'firstName lastName')
      .lean();
    const rows = visits.map((v) => {
      const waitMs = new Date(v.consultationStartTime) - new Date(v.arrivalTime);
      return {
        visitId: v._id,
        patientId: v.patient,
        provider: v.provider,
        arrivalTime: v.arrivalTime,
        consultationStartTime: v.consultationStartTime,
        waitingTimeMinutes: Math.round(waitMs / 60000),
      };
    });
    const avgWait = rows.length ? rows.reduce((s, r) => s + r.waitingTimeMinutes, 0) / rows.length : 0;
    return ApiResponse.success(res, { rows, averageWaitingTimeMinutes: Math.round(avgWait), total: rows.length });
  } catch (err) {
    next(err);
  }
};

/**
 * Operational: Doctor productivity (consultations / appointments completed per provider)
 * Query: startDate, endDate, hospitalId
 */
const getDoctorProductivity = async (req, res, next) => {
  try {
    const { startDate, endDate, hospitalId } = req.query;
    const match = applyHospitalFilter(req, { status: 'completed' });
    if (hospitalId) match.hospital = hospitalId;
    if (startDate) match.appointmentDate = { ...match.appointmentDate, $gte: new Date(startDate) };
    if (endDate) match.appointmentDate = { ...match.appointmentDate, $lte: new Date(endDate) };

    const data = await Appointment.aggregate([
      { $match: match },
      { $group: { _id: '$doctor', count: { $sum: 1 } } },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $project: { doctorId: '$_id', doctorName: { $concat: ['$user.firstName', ' ', '$user.lastName'] }, count: 1 } },
      { $sort: { count: -1 } },
    ]);
    return ApiResponse.success(res, data);
  } catch (err) {
    next(err);
  }
};

/**
 * Operational: Lab turnaround time (order to result)
 * Query: startDate, endDate, hospitalId
 */
const getLabTurnaroundTime = async (req, res, next) => {
  try {
    const { startDate, endDate, hospitalId } = req.query;
    const filter = applyHospitalFilter(req, { status: 'completed' });
    if (hospitalId) filter.hospital = hospitalId;
    if (startDate) filter.createdAt = { ...filter.createdAt, $gte: new Date(startDate) };
    if (endDate) filter.createdAt = { ...filter.createdAt, $lte: new Date(endDate) };

    const LabResult = require('../models/LabResult');
    const requests = await LabRequest.find(filter).lean();
    const resultIds = requests.flatMap((r) => (r._id ? [r._id] : []));
    const results = await LabResult.find({ request: { $in: resultIds } }).select('request createdAt').lean();
    const byRequest = {};
    results.forEach((r) => {
      const reqId = r.request && r.request.toString();
      if (!byRequest[reqId] || new Date(r.createdAt) > new Date(byRequest[reqId].createdAt)) {
        byRequest[reqId] = r;
      }
    });
    const rows = requests
      .filter((r) => byRequest[r._id.toString()])
      .map((r) => {
        const res = byRequest[r._id.toString()];
        const tatMs = new Date(res.createdAt) - new Date(r.createdAt);
        return { labRequestId: r._id, createdAt: r.createdAt, resultAt: res.createdAt, turnaroundMinutes: Math.round(tatMs / 60000) };
      });
    const avgTat = rows.length ? rows.reduce((s, r) => s + r.turnaroundMinutes, 0) / rows.length : 0;
    return ApiResponse.success(res, { rows, averageTurnaroundMinutes: Math.round(avgTat), total: rows.length });
  } catch (err) {
    next(err);
  }
};

/**
 * Financial: Daily revenue
 */
const getDailyRevenue = async (req, res, next) => {
  try {
    const { startDate, endDate, hospitalId } = req.query;
    const match = { status: 'completed', paidAt: { $exists: true, $ne: null } };
    if (startDate) match.paidAt = { ...match.paidAt, $gte: new Date(startDate) };
    if (endDate) match.paidAt = { ...match.paidAt, $lte: new Date(endDate) };

    const data = await Payment.aggregate([
      { $match: match },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$paidAt' } }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);
    return ApiResponse.success(res, data);
  } catch (err) {
    next(err);
  }
};

/**
 * Financial: Monthly revenue
 */
const getMonthlyRevenue = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const match = { status: 'completed', paidAt: { $exists: true, $ne: null } };
    if (startDate) match.paidAt = { ...match.paidAt, $gte: new Date(startDate) };
    if (endDate) match.paidAt = { ...match.paidAt, $lte: new Date(endDate) };

    const data = await Payment.aggregate([
      { $match: match },
      { $group: { _id: { year: { $year: '$paidAt' }, month: { $month: '$paidAt' } }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);
    return ApiResponse.success(res, data);
  } catch (err) {
    next(err);
  }
};

/**
 * Financial: Outstanding payments (invoices with balance > 0)
 */
const getOutstandingPayments = async (req, res, next) => {
  try {
    const filter = applyHospitalFilter(req, { balance: { $gt: 0 }, status: { $in: ['issued', 'partially_paid'] } });
    const invoices = await Invoice.find(filter)
      .populate('patient', 'pvid firstName lastName phone')
      .populate('hospital', 'name')
      .sort({ dueDate: 1 })
      .lean();
    const totalOutstanding = invoices.reduce((s, i) => s + i.balance, 0);
    return ApiResponse.success(res, { invoices, totalOutstanding });
  } catch (err) {
    next(err);
  }
};

/**
 * Clinical: Admission trends
 * Query: startDate, endDate, hospitalId, groupBy (month|week)
 */
const getAdmissionTrends = async (req, res, next) => {
  try {
    const { startDate, endDate, hospitalId, groupBy = 'month' } = req.query;
    const filter = applyHospitalFilter(req, {});
    if (hospitalId) filter.hospital = hospitalId;
    if (startDate) filter.admissionDate = { ...filter.admissionDate, $gte: new Date(startDate) };
    if (endDate) filter.admissionDate = { ...filter.admissionDate, $lte: new Date(endDate) };

    const groupId =
      groupBy === 'month'
        ? { year: { $year: '$admissionDate' }, month: { $month: '$admissionDate' } }
        : { year: { $year: '$admissionDate' }, week: { $week: '$admissionDate' } };

    const data = await Admission.aggregate([
      { $match: filter },
      { $group: { _id: groupId, count: { $sum: 1 }, discharged: { $sum: { $cond: [{ $eq: ['$status', 'discharged'] }, 1, 0] } } } },
      { $sort: { _id: 1 } },
    ]);
    return ApiResponse.success(res, data);
  } catch (err) {
    next(err);
  }
};

/**
 * Clinical: Disease prevalence (from consultation diagnosis)
 * Query: startDate, endDate, hospitalId (filter via appointment)
 */
const getDiseasePrevalence = async (req, res, next) => {
  try {
    const { startDate, endDate, hospitalId } = req.query;
    const filter = { diagnosis: { $exists: true, $ne: '' } };
    if (startDate) filter.createdAt = { ...filter.createdAt, $gte: new Date(startDate) };
    if (endDate) filter.createdAt = { ...filter.createdAt, $lte: new Date(endDate) };

    const data = await Consultation.aggregate([
      { $match: filter },
      { $lookup: { from: 'appointments', localField: 'appointment', foreignField: '_id', as: 'apt' } },
      { $unwind: '$apt' },
      ...(hospitalId || (req.user.role === 'HOSPITAL_ADMIN' && req.user.hospital)
        ? [{ $match: { 'apt.hospital': hospitalId ? new mongoose.Types.ObjectId(hospitalId) : req.user.hospital } }]
        : []),
      { $group: { _id: '$diagnosis', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 50 },
    ]);
    return ApiResponse.success(res, data);
  } catch (err) {
    next(err);
  }
};

/**
 * Export report as CSV (simple tabular)
 * Query: reportType (dailyPatientCount|waitingTime|doctorProductivity|dailyRevenue|outstanding|admissionTrends), ...same as report
 */
const exportReport = async (req, res, next) => {
  try {
    const { reportType, startDate, endDate, hospitalId } = req.query;
    let data = [];
    let filename = 'report.csv';
    let headers = [];
    const filter = applyHospitalFilter(req, {});

    switch (reportType) {
      case 'dailyPatientCount': {
        if (startDate) filter.arrivalTime = { ...filter.arrivalTime, $gte: new Date(startDate) };
        if (endDate) filter.arrivalTime = { ...filter.arrivalTime, $lte: new Date(endDate) };
        const agg = await Visit.aggregate([
          { $match: filter },
          { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$arrivalTime' } }, count: { $sum: 1 } } },
          { $sort: { _id: 1 } },
        ]);
        data = agg.map((d) => [d._id, d.count]);
        headers = ['Date', 'Count'];
        filename = 'daily_patient_count.csv';
        break;
      }
      case 'waitingTime': {
        filter.consultationStartTime = { $exists: true, $ne: null };
        if (startDate) filter.arrivalTime = { ...filter.arrivalTime, $gte: new Date(startDate) };
        if (endDate) filter.arrivalTime = { ...filter.arrivalTime, $lte: new Date(endDate) };
        const visits = await Visit.find(filter).select('arrivalTime consultationStartTime').lean();
        data = visits.map((v) => [
          v._id,
          Math.round((new Date(v.consultationStartTime) - new Date(v.arrivalTime)) / 60000),
          v.arrivalTime,
          v.consultationStartTime,
        ]);
        headers = ['VisitId', 'WaitingTimeMinutes', 'ArrivalTime', 'ConsultationStartTime'];
        filename = 'waiting_time_report.csv';
        break;
      }
      case 'doctorProductivity': {
        const match = applyHospitalFilter(req, { status: 'completed' });
        if (hospitalId) match.hospital = hospitalId;
        if (startDate) match.appointmentDate = { ...match.appointmentDate, $gte: new Date(startDate) };
        if (endDate) match.appointmentDate = { ...match.appointmentDate, $lte: new Date(endDate) };
        const agg = await Appointment.aggregate([
          { $match: match },
          { $group: { _id: '$doctor', count: { $sum: 1 } } },
          { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'u' } },
          { $unwind: '$u' },
          { $project: { doctorId: '$_id', doctorName: { $concat: ['$u.firstName', ' ', '$u.lastName'] }, count: 1 } },
        ]);
        data = agg.map((d) => [d.doctorId, d.doctorName, d.count]);
        headers = ['DoctorId', 'DoctorName', 'CompletedCount'];
        filename = 'doctor_productivity.csv';
        break;
      }
      case 'dailyRevenue': {
        const match = { status: 'completed', paidAt: { $exists: true, $ne: null } };
        if (startDate) match.paidAt = { ...match.paidAt, $gte: new Date(startDate) };
        if (endDate) match.paidAt = { ...match.paidAt, $lte: new Date(endDate) };
        const agg = await Payment.aggregate([
          { $match: match },
          { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$paidAt' } }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
          { $sort: { _id: 1 } },
        ]);
        data = agg.map((d) => [d._id, d.total, d.count]);
        headers = ['Date', 'Total', 'PaymentCount'];
        filename = 'daily_revenue.csv';
        break;
      }
      case 'outstanding': {
        const invFilter = applyHospitalFilter(req, { balance: { $gt: 0 }, status: { $in: ['issued', 'partially_paid'] } });
        const invoices = await Invoice.find(invFilter).populate('patient', 'pvid firstName lastName').lean();
        data = invoices.map((i) => [i.invoiceNumber, i.patient?.pvid, `${i.patient?.firstName || ''} ${i.patient?.lastName || ''}`.trim(), i.total, i.balance]);
        headers = ['InvoiceNumber', 'PVID', 'PatientName', 'Total', 'Balance'];
        filename = 'outstanding_payments.csv';
        break;
      }
      case 'admissionTrends': {
        if (startDate) filter.admissionDate = { ...filter.admissionDate, $gte: new Date(startDate) };
        if (endDate) filter.admissionDate = { ...filter.admissionDate, $lte: new Date(endDate) };
        const agg = await Admission.aggregate([
          { $match: filter },
          { $group: { _id: { year: { $year: '$admissionDate' }, month: { $month: '$admissionDate' } }, count: { $sum: 1 }, discharged: { $sum: { $cond: [{ $eq: ['$status', 'discharged'] }, 1, 0] } } } },
          { $sort: { '_id.year': 1, '_id.month': 1 } },
        ]);
        data = agg.map((d) => [`${d._id.year}-${d._id.month}`, d.count, d.discharged]);
        headers = ['Period', 'Admissions', 'Discharged'];
        filename = 'admission_trends.csv';
        break;
      }
      default:
        return ApiResponse.error(res, 'Invalid reportType for export.', 400);
    }

    const csv = [headers.join(','), ...data.map((row) => row.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(csv);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDailyPatientCount,
  getWaitingTimeReport,
  getDoctorProductivity,
  getLabTurnaroundTime,
  getDailyRevenue,
  getMonthlyRevenue,
  getOutstandingPayments,
  getAdmissionTrends,
  getDiseasePrevalence,
  exportReport,
};
