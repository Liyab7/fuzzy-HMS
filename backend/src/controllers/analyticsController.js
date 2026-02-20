const Appointment = require('../models/Appointment');
const User = require('../models/User');
const Hospital = require('../models/Hospital');
const Patient = require('../models/Patient');
const Payment = require('../models/Payment');
const Transaction = require('../models/Transaction');
const Claim = require('../models/Claim');
const { ApiResponse } = require('../utils/apiResponse');

/**
 * Get analytics for Super Admin / Hospital Admin dashboards.
 * Query: hospitalId, startDate, endDate (ISO), groupBy (day|week|month)
 */
const getOverviewStats = async (req, res, next) => {
  try {
    const { hospitalId } = req.query;
    const filter = {};
    if (hospitalId) filter.hospital = hospitalId;
    if (req.user.role === 'HOSPITAL_ADMIN' && req.user.hospital) filter.hospital = req.user.hospital;

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const [
      totalHospitals,
      totalStaff,
      totalPatients,
      appointmentsThisMonth,
      appointmentsLastMonth,
      completedPaymentsThisMonth,
      pendingClaims,
    ] = await Promise.all([
      hospitalId ? Promise.resolve(1) : Hospital.countDocuments({ isActive: true }),
      User.countDocuments({ ...filter, isActive: true, role: { $ne: 'PATIENT' } }),
      Patient.countDocuments(filter.hospital ? { hospital: filter.hospital } : {}),
      Appointment.countDocuments({
        ...filter,
        appointmentDate: { $gte: startOfMonth },
        status: { $in: ['pending', 'confirmed', 'in-progress', 'completed'] },
      }),
      Appointment.countDocuments({
        ...filter,
        appointmentDate: { $gte: startOfLastMonth, $lt: startOfMonth },
        status: { $in: ['pending', 'confirmed', 'in-progress', 'completed'] },
      }),
      Payment.countDocuments({
        ...filter,
        status: 'completed',
        paidAt: { $gte: startOfMonth },
      }),
      Claim.countDocuments({ ...filter, status: { $in: ['submitted', 'processing'] } }),
    ]);

    const revenueThisMonth = await Payment.aggregate([
      { $match: { status: 'completed', paidAt: { $gte: startOfMonth } } },
      ...(filter.hospital ? [{ $lookup: { from: 'appointments', localField: 'metadata.appointment', foreignField: '_id', as: 'apt' } }, { $match: { 'apt.hospital': filter.hospital } }] : []),
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]).then((r) => (r[0]?.total ?? 0));

    return ApiResponse.success(res, {
      totalHospitals,
      totalStaff,
      totalPatients,
      appointmentsThisMonth,
      appointmentsLastMonth,
      appointmentTrend: appointmentsLastMonth > 0 ? ((appointmentsThisMonth - appointmentsLastMonth) / appointmentsLastMonth) * 100 : 0,
      completedPaymentsThisMonth,
      revenueThisMonth,
      pendingClaims,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Chart data: appointments over time. groupBy = day|week|month
 */
const getAppointmentsOverTime = async (req, res, next) => {
  try {
    const { startDate, endDate, hospitalId, groupBy = 'day' } = req.query;
    const filter = {};
    if (hospitalId) filter.hospital = hospitalId;
    if (req.user.hospital && req.user.role === 'HOSPITAL_ADMIN') filter.hospital = req.user.hospital;
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();
    filter.appointmentDate = { $gte: start, $lte: end };

    const format = groupBy === 'month' ? '%Y-%m' : groupBy === 'week' ? '%Y-%W' : '%Y-%m-%d';
    const groupId = groupBy === 'month' ? { year: { $year: '$appointmentDate' }, month: { $month: '$appointmentDate' } } : groupBy === 'week' ? { year: { $year: '$appointmentDate' }, week: { $week: '$appointmentDate' } } : { date: { $dateToString: { format: '%Y-%m-%d', date: '$appointmentDate' } } };

    const data = await Appointment.aggregate([
      { $match: filter },
      { $group: { _id: groupId, count: { $sum: 1 }, completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } } }},
      { $sort: { _id: 1 } },
    ]);

    return ApiResponse.success(res, data);
  } catch (err) {
    next(err);
  }
};

/**
 * Revenue over time for charts
 */
const getRevenueOverTime = async (req, res, next) => {
  try {
    const { startDate, endDate, hospitalId, groupBy = 'month' } = req.query;
    const match = { status: 'completed', paidAt: { $exists: true, $ne: null } };
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();
    match.paidAt = { $gte: start, $lte: end };

    const groupId = groupBy === 'month' ? { year: { $year: '$paidAt' }, month: { $month: '$paidAt' } } : { date: { $dateToString: { format: '%Y-%m-%d', date: '$paidAt' } } };

    const data = await Payment.aggregate([
      { $match: match },
      { $group: { _id: groupId, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    return ApiResponse.success(res, data);
  } catch (err) {
    next(err);
  }
};

/**
 * Staff distribution by role (for pie chart)
 */
const getStaffByRole = async (req, res, next) => {
  try {
    const { hospitalId } = req.query;
    const filter = { isActive: true, role: { $nin: ['PATIENT'] } };
    if (hospitalId) filter.hospital = hospitalId;
    if (req.user.role === 'HOSPITAL_ADMIN' && req.user.hospital) filter.hospital = req.user.hospital;

    const data = await User.aggregate([
      { $match: filter },
      { $group: { _id: '$role', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    return ApiResponse.success(res, data);
  } catch (err) {
    next(err);
  }
};

/**
 * Appointment status distribution
 */
const getAppointmentsByStatus = async (req, res, next) => {
  try {
    const { hospitalId, startDate, endDate } = req.query;
    const filter = {};
    if (hospitalId) filter.hospital = hospitalId;
    if (req.user.hospital && req.user.role === 'HOSPITAL_ADMIN') filter.hospital = req.user.hospital;
    if (startDate) filter.appointmentDate = { ...filter.appointmentDate, $gte: new Date(startDate) };
    if (endDate) filter.appointmentDate = { ...filter.appointmentDate, $lte: new Date(endDate) };

    const data = await Appointment.aggregate([
      { $match: Object.keys(filter).length ? filter : {} },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    return ApiResponse.success(res, data);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getOverviewStats,
  getAppointmentsOverTime,
  getRevenueOverTime,
  getStaffByRole,
  getAppointmentsByStatus,
};
