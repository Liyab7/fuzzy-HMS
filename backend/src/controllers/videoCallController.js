const crypto = require('crypto');
const VideoCall = require('../models/VideoCall');
const Appointment = require('../models/Appointment');
const { ApiResponse } = require('../utils/apiResponse');

const createVideoCall = async (req, res, next) => {
  try {
    const { appointmentId } = req.body;
    const appointment = await Appointment.findById(appointmentId)
      .populate('patient', 'firstName lastName')
      .populate('doctor', 'firstName lastName');
    if (!appointment) return ApiResponse.error(res, 'Appointment not found.', 404);
    if (appointment.doctor._id.toString() !== req.user._id.toString() && appointment.patient._id.toString() !== req.user._id.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    const roomId = crypto.randomBytes(16).toString('hex');
    const videoCall = await VideoCall.create({
      appointment: appointment._id,
      doctor: appointment.doctor._id,
      patient: appointment.patient._id,
      roomId,
      status: 'initiated',
    });
    await Appointment.findByIdAndUpdate(appointmentId, { videoCall: videoCall._id });
    return ApiResponse.success(res, {
      ...videoCall.toObject(),
      roomId,
    }, 'Video call created.', 201);
  } catch (err) {
    next(err);
  }
};

const getVideoCallById = async (req, res, next) => {
  try {
    const videoCall = await VideoCall.findById(req.params.id)
      .populate('appointment')
      .populate('doctor', 'firstName lastName')
      .populate('patient', 'firstName lastName');
    if (!videoCall) return ApiResponse.error(res, 'Video call not found.', 404);
    return ApiResponse.success(res, videoCall);
  } catch (err) {
    next(err);
  }
};

const endVideoCall = async (req, res, next) => {
  try {
    const videoCall = await VideoCall.findById(req.params.id);
    if (!videoCall) return ApiResponse.error(res, 'Video call not found.', 404);
    videoCall.status = 'ended';
    videoCall.endedAt = new Date();
    if (videoCall.startedAt) {
      videoCall.duration = Math.floor((videoCall.endedAt - videoCall.startedAt) / 1000);
    }
    await videoCall.save();
    return ApiResponse.success(res, videoCall, 'Call ended.');
  } catch (err) {
    next(err);
  }
};

const getVideoCallByAppointment = async (req, res, next) => {
  try {
    const videoCall = await VideoCall.findOne({ appointment: req.params.appointmentId })
      .populate('doctor', 'firstName lastName')
      .populate('patient', 'firstName lastName');
    if (!videoCall) return ApiResponse.error(res, 'Video call not found.', 404);
    return ApiResponse.success(res, videoCall);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createVideoCall,
  getVideoCallById,
  endVideoCall,
  getVideoCallByAppointment,
};
