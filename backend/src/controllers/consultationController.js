const Consultation = require('../models/Consultation');
const { ApiResponse } = require('../utils/apiResponse');

const getConsultationById = async (req, res, next) => {
  try {
    const consultation = await Consultation.findById(req.params.id)
      .populate('appointment')
      .populate('patient', 'firstName lastName email')
      .populate('doctor', 'firstName lastName email');
    if (!consultation) return ApiResponse.error(res, 'Consultation not found.', 404);
    if (consultation.doctor?._id && consultation.doctor._id.toString() !== req.user._id.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    return ApiResponse.success(res, consultation);
  } catch (err) {
    next(err);
  }
};

const updateConsultation = async (req, res, next) => {
  try {
    const { chiefComplaint, diagnosis, followUpDate, status } = req.body;
    const consultation = await Consultation.findById(req.params.id);
    if (!consultation) return ApiResponse.error(res, 'Consultation not found.', 404);
    if (consultation.doctor.toString() !== req.user._id.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    if (chiefComplaint !== undefined) consultation.chiefComplaint = chiefComplaint;
    if (diagnosis !== undefined) consultation.diagnosis = diagnosis;
    if (followUpDate !== undefined) consultation.followUpDate = followUpDate;
    if (status !== undefined) consultation.status = status;
    if (status === 'completed') consultation.completedAt = new Date();
    await consultation.save();
    const populated = await Consultation.findById(consultation._id)
      .populate('appointment')
      .populate('patient', 'firstName lastName email')
      .populate('doctor', 'firstName lastName');
    return ApiResponse.success(res, populated, 'Consultation updated.');
  } catch (err) {
    next(err);
  }
};

const addNotes = async (req, res, next) => {
  try {
    const { notes } = req.body;
    const consultation = await Consultation.findByIdAndUpdate(
      req.params.id,
      { notes },
      { new: true }
    ).populate('patient', 'firstName lastName').populate('doctor', 'firstName lastName');
    if (!consultation) return ApiResponse.error(res, 'Consultation not found.', 404);
    return ApiResponse.success(res, consultation, 'Notes updated.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getConsultationById, updateConsultation, addNotes };
