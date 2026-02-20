const Appointment = require('../models/Appointment');
const Consultation = require('../models/Consultation');
const Schedule = require('../models/Schedule');
const { ApiResponse } = require('../utils/apiResponse');
const notificationService = require('../services/notificationService');

const getAppointments = async (req, res, next) => {
  try {
    const { status, doctorId, patientId, hospital, startDate, endDate, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (req.user.role === 'HOSPITAL_ADMIN' && req.user.hospital) filter.hospital = req.user.hospital;
    if (req.user.role === 'DOCTOR') filter.doctor = req.user._id;
    if (req.user.role === 'PATIENT') filter.patient = req.user._id;
    if ((req.user.role === 'CARE_COORDINATOR' || req.user.role === 'LAB_TECHNICIAN') && req.user.hospital) filter.hospital = req.user.hospital;
    if (status) filter.status = status;
    if (doctorId) filter.doctor = doctorId;
    if (patientId) filter.patient = patientId;
    if (hospital) filter.hospital = hospital;
    if (startDate || endDate) {
      filter.appointmentDate = {};
      if (startDate) filter.appointmentDate.$gte = new Date(startDate);
      if (endDate) filter.appointmentDate.$lte = new Date(endDate);
    }
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [appointments, total] = await Promise.all([
      Appointment.find(filter)
        .populate('patient', 'firstName lastName email')
        .populate('doctor', 'firstName lastName email')
        .populate('hospital', 'name')
        .populate('department', 'name')
        .skip(skip)
        .limit(parseInt(limit, 10))
        .sort({ appointmentDate: 1, appointmentTime: 1 }),
      Appointment.countDocuments(filter),
    ]);
    return ApiResponse.success(res, { appointments, total, page: parseInt(page, 10), limit: parseInt(limit, 10) });
  } catch (err) {
    next(err);
  }
};

const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'firstName lastName email phone')
      .populate('doctor', 'firstName lastName email')
      .populate('hospital', 'name address')
      .populate('department', 'name')
      .populate('consultation')
      .populate('videoCall');
    if (!appointment) {
      return ApiResponse.error(res, 'Appointment not found.', 404);
    }
    if (req.user.role === 'HOSPITAL_ADMIN' && appointment.hospital?._id.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    if (req.user.role === 'DOCTOR' && appointment.doctor?._id.toString() !== req.user._id.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    if (req.user.role === 'PATIENT' && appointment.patient?._id.toString() !== req.user._id.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    return ApiResponse.success(res, appointment);
  } catch (err) {
    next(err);
  }
};

const createAppointment = async (req, res, next) => {
  try {
    const { patientId, doctorId, hospitalId, departmentId, appointmentDate, appointmentTime, duration, type, reason, notes, visitType, roomId, examRoom } = req.body;
    const patient = patientId || (req.user.role === 'PATIENT' ? req.user._id : null);
    if (!patient) return ApiResponse.error(res, 'Patient is required.', 400);
    const appointment = await Appointment.create({
      patient,
      doctor: doctorId,
      hospital: hospitalId || req.user.hospital,
      department: departmentId,
      appointmentDate: new Date(appointmentDate),
      appointmentTime,
      duration: duration || 30,
      type: type || 'consultation',
      visitType: visitType || undefined,
      room: roomId || undefined,
      examRoom: examRoom || undefined,
      reason: reason || 'Consultation',
      notes,
    });
    const populated = await Appointment.findById(appointment._id)
      .populate('patient', 'firstName lastName email')
      .populate('doctor', 'firstName lastName email')
      .populate('hospital', 'name')
      .populate('department', 'name');
    await notificationService.createNotification(
      doctorId,
      'New Appointment',
      `New appointment scheduled for ${appointmentDate} at ${appointmentTime}`,
      'appointment',
      { appointmentId: appointment._id }
    );
    return ApiResponse.success(res, populated, 'Appointment created.', 201);
  } catch (err) {
    next(err);
  }
};

const updateAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return ApiResponse.error(res, 'Appointment not found.', 404);
    const { appointmentDate, appointmentTime, duration, reason, notes } = req.body;
    if (appointmentDate !== undefined) appointment.appointmentDate = new Date(appointmentDate);
    if (appointmentTime !== undefined) appointment.appointmentTime = appointmentTime;
    if (duration !== undefined) appointment.duration = duration;
    if (reason !== undefined) appointment.reason = reason;
    if (notes !== undefined) appointment.notes = notes;
    await appointment.save();
    const populated = await Appointment.findById(appointment._id)
      .populate('patient', 'firstName lastName email')
      .populate('doctor', 'firstName lastName email')
      .populate('hospital', 'name')
      .populate('department', 'name');
    return ApiResponse.success(res, populated, 'Appointment updated.');
  } catch (err) {
    next(err);
  }
};

const deleteAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return ApiResponse.error(res, 'Appointment not found.', 404);
    appointment.status = 'cancelled';
    appointment.cancelledBy = req.user._id;
    appointment.cancelledAt = new Date();
    appointment.cancelReason = req.body.cancelReason || 'Cancelled by user';
    await appointment.save({ validateBeforeSave: false });
    return ApiResponse.success(res, null, 'Appointment cancelled.');
  } catch (err) {
    next(err);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const valid = ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'];
    if (!valid.includes(status)) {
      return ApiResponse.error(res, 'Invalid status.', 400);
    }
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('patient', 'firstName lastName email').populate('doctor', 'firstName lastName email');
    if (!appointment) return ApiResponse.error(res, 'Appointment not found.', 404);
    return ApiResponse.success(res, appointment, 'Status updated.');
  } catch (err) {
    next(err);
  }
};

const reassignAppointment = async (req, res, next) => {
  try {
    const { doctorId } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { doctor: doctorId },
      { new: true }
    ).populate('patient', 'firstName lastName').populate('doctor', 'firstName lastName').populate('hospital', 'name');
    if (!appointment) return ApiResponse.error(res, 'Appointment not found.', 404);
    return ApiResponse.success(res, appointment, 'Appointment reassigned.');
  } catch (err) {
    next(err);
  }
};

const getDoctorAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ doctor: req.params.doctorId })
      .populate('patient', 'firstName lastName email')
      .populate('hospital', 'name')
      .sort({ appointmentDate: 1, appointmentTime: 1 });
    return ApiResponse.success(res, appointments);
  } catch (err) {
    next(err);
  }
};

const getPatientAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patient: req.params.patientId })
      .populate('doctor', 'firstName lastName email')
      .populate('hospital', 'name')
      .sort({ appointmentDate: -1, appointmentTime: 1 });
    return ApiResponse.success(res, appointments);
  } catch (err) {
    next(err);
  }
};

const startConsultation = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return ApiResponse.error(res, 'Appointment not found.', 404);
    if (appointment.doctor.toString() !== req.user._id.toString()) {
      return ApiResponse.error(res, 'Only the assigned doctor can start this consultation.', 403);
    }
    let consultation = await Consultation.findOne({ appointment: appointment._id });
    if (!consultation) {
      consultation = await Consultation.create({
        appointment: appointment._id,
        patient: appointment.patient,
        doctor: appointment.doctor,
        status: 'in-progress',
      });
      appointment.consultation = consultation._id;
      appointment.status = 'in-progress';
      await appointment.save({ validateBeforeSave: false });
    }
    const populated = await Consultation.findById(consultation._id)
      .populate('appointment')
      .populate('patient', 'firstName lastName')
      .populate('doctor', 'firstName lastName');
    return ApiResponse.success(res, populated, 'Consultation started.', 201);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  updateStatus,
  reassignAppointment,
  getDoctorAppointments,
  getPatientAppointments,
  startConsultation,
};
