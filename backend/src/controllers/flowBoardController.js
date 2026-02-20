const Visit = require('../models/Visit');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const { ApiResponse } = require('../utils/apiResponse');
const { VISIT_STATUS, VISIT_TYPES } = require('../models/Visit');
const { audit } = require('../utils/auditLogger');

/**
 * List visits for the Flow Board with filters.
 * Query: provider, status, category (visitType), room, facility (hospitalId), startDate, endDate, page, limit
 */
const getFlowBoard = async (req, res, next) => {
  try {
    const { provider, status, category, room, facility, startDate, endDate, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (req.user.role === 'HOSPITAL_ADMIN' && req.user.hospital) filter.hospital = req.user.hospital;
    if (facility) filter.hospital = facility;
    if (provider) filter.provider = provider;
    if (status) filter.status = status;
    if (category) filter.visitType = category;
    if (room) filter.$or = [{ examRoom: room }, { room }];

    if (startDate || endDate) {
      filter.arrivalTime = {};
      if (startDate) filter.arrivalTime.$gte = new Date(startDate);
      if (endDate) filter.arrivalTime.$lte = new Date(endDate);
    }

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [visits, total] = await Promise.all([
      Visit.find(filter)
        .populate('patient', 'pvid oldPatientId firstName lastName phone dateOfBirth user')
        .populate('appointment', 'appointmentDate appointmentTime status reason')
        .populate('provider', 'firstName lastName')
        .populate('hospital', 'name')
        .populate('department', 'name')
        .populate('room', 'name code')
        .populate('updatedBy', 'firstName lastName')
        .skip(skip)
        .limit(parseInt(limit, 10))
        .sort({ statusUpdatedAt: -1, arrivalTime: -1 }),
      Visit.countDocuments(filter),
    ]);

    const rows = visits.map((v) => {
      const p = v.patient;
      const appointmentTime = v.appointment?.appointmentDate
        ? new Date(v.appointment.appointmentDate).toISOString()
        : null;
      const totalMins = v.checkOutTime
        ? Math.round((new Date(v.checkOutTime) - new Date(v.arrivalTime)) / 60000)
        : v.statusUpdatedAt
          ? Math.round((new Date() - new Date(v.arrivalTime)) / 60000)
          : null;
      return {
        _id: v._id,
        pvid: p?.pvid,
        oldId: p?.oldPatientId,
        patientName: p ? [p.firstName, p.lastName].filter(Boolean).join(' ') || (p.user && `${p.user.firstName} ${p.user.lastName}`) : null,
        reason: v.reason || v.appointment?.reason,
        examRoom: v.examRoom || v.room?.name,
        appointmentTime,
        arrivalTime: v.arrivalTime,
        currentStatusTime: v.statusUpdatedAt,
        totalTimeMinutes: totalMins,
        checkOutTime: v.checkOutTime,
        status: v.status,
        visitType: v.visitType,
        isInpatient: v.isInpatient,
        provider: v.provider,
        updatedBy: v.updatedBy,
      };
    });

    return ApiResponse.success(res, { visits: rows, total, page: parseInt(page, 10), limit: parseInt(limit, 10) });
  } catch (err) {
    next(err);
  }
};

/**
 * Create a visit (from appointment or walk-in).
 * Body: patientId (Patient _id), appointmentId (optional), hospitalId, providerId, reason, visitType, examRoom
 */
const createVisit = async (req, res, next) => {
  try {
    const { patientId, appointmentId, hospitalId, providerId, reason, visitType, examRoom, roomId } = req.body;
    const facilityId = hospitalId || req.user.hospital;
    if (!facilityId) return ApiResponse.error(res, 'Hospital is required.', 400);

    let patient = null;
    let appointment = null;

    if (appointmentId) {
      appointment = await Appointment.findById(appointmentId);
      if (!appointment) return ApiResponse.error(res, 'Appointment not found.', 404);
      if (appointment.hospital.toString() !== facilityId.toString()) {
        return ApiResponse.error(res, 'Appointment does not belong to this facility.', 400);
      }
      const patientUserId = appointment.patient && appointment.patient.toString();
      patient = patientUserId ? await Patient.findOne({ user: appointment.patient, hospital: facilityId }) : null;
      if (!patient && patientUserId) patient = await Patient.findOne({ user: appointment.patient });
      if (!patient) return ApiResponse.error(res, 'Patient record not found for this appointment.', 404);
    } else {
      if (!patientId) return ApiResponse.error(res, 'Patient ID or Appointment ID is required.', 400);
      patient = await Patient.findById(patientId);
      if (!patient) return ApiResponse.error(res, 'Patient not found.', 404);
      if (patient.hospital && patient.hospital.toString() !== facilityId.toString()) {
        return ApiResponse.error(res, 'Patient does not belong to this facility.', 400);
      }
    }

    const existing = await Visit.findOne({
      patient: patient._id,
      status: { $nin: ['checked-out', 'discharged'] },
      hospital: facilityId,
    });
    if (existing) return ApiResponse.error(res, 'Patient already has an active visit.', 400);

    const visit = await Visit.create({
      patient: patient._id,
      appointment: appointment?._id,
      hospital: facilityId,
      department: appointment?.department,
      provider: providerId || appointment?.doctor || req.user._id,
      reason: reason || appointment?.reason,
      visitType: visitType || (appointment ? 'review' : 'walk-in'),
      status: 'arrived',
      examRoom: examRoom || undefined,
      room: roomId || undefined,
      arrivalTime: new Date(),
      updatedBy: req.user._id,
    });

    const populated = await Visit.findById(visit._id)
      .populate('patient', 'pvid oldPatientId firstName lastName')
      .populate('provider', 'firstName lastName')
      .populate('hospital', 'name');
    await audit(req, { action: 'create', resource: 'Visit', resourceId: visit._id.toString(), details: { patientId: patient._id, status: 'arrived' } });
    return ApiResponse.success(res, populated, 'Visit started.', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Update visit status (flow board status transition).
 * Body: status, examRoom?, checkOutTime? (for checked-out)
 */
const updateVisitStatus = async (req, res, next) => {
  try {
    const { status, examRoom, checkOutTime } = req.body;
    if (!status || !VISIT_STATUS.includes(status)) {
      return ApiResponse.error(res, 'Valid status is required.', 400);
    }
    const visit = await Visit.findById(req.params.id);
    if (!visit) return ApiResponse.error(res, 'Visit not found.', 404);
    if (req.user.role === 'HOSPITAL_ADMIN' && visit.hospital.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }

    const previousStatus = visit.status;
    visit.status = status;
    visit.statusUpdatedAt = new Date();
    visit.updatedBy = req.user._id;
    if (examRoom !== undefined) visit.examRoom = examRoom;
    if (status === 'checked-out' || status === 'discharged') visit.checkOutTime = checkOutTime || new Date();
    if (status === 'in-consultation' && !visit.consultationStartTime) visit.consultationStartTime = new Date();
    await visit.save();

    await audit(req, {
      action: 'update',
      resource: 'Visit',
      resourceId: visit._id.toString(),
      details: { previousStatus, newStatus: status },
    });
    const populated = await Visit.findById(visit._id)
      .populate('patient', 'pvid firstName lastName')
      .populate('provider', 'firstName lastName');
    return ApiResponse.success(res, populated, 'Visit status updated.');
  } catch (err) {
    next(err);
  }
};

/**
 * Get a single visit by id
 */
const getVisitById = async (req, res, next) => {
  try {
    const visit = await Visit.findById(req.params.id)
      .populate('patient')
      .populate('appointment')
      .populate('provider', 'firstName lastName')
      .populate('hospital', 'name')
      .populate('department', 'name')
      .populate('room')
      .populate('updatedBy', 'firstName lastName');
    if (!visit) return ApiResponse.error(res, 'Visit not found.', 404);
    if (req.user.role === 'HOSPITAL_ADMIN' && visit.hospital._id.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    return ApiResponse.success(res, visit);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getFlowBoard,
  createVisit,
  updateVisitStatus,
  getVisitById,
};
