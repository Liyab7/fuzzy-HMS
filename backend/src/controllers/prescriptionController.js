const Prescription = require('../models/Prescription');
const { ApiResponse } = require('../utils/apiResponse');
const pdfGeneratorService = require('../services/pdfGeneratorService');

const getPrescriptions = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'DOCTOR') filter.doctor = req.user._id;
    if (req.user.role === 'PATIENT') filter.patient = req.user._id;
    if (req.query.patientId) filter.patient = req.query.patientId;
    if (req.query.doctorId) filter.doctor = req.query.doctorId;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.consultationId) filter.consultation = req.query.consultationId;
    const prescriptions = await Prescription.find(filter)
      .populate('patient', 'firstName lastName email')
      .populate('doctor', 'firstName lastName email')
      .populate('consultation')
      .sort('-createdAt');
    return ApiResponse.success(res, prescriptions);
  } catch (err) {
    next(err);
  }
};

const getPrescriptionById = async (req, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patient', 'firstName lastName email')
      .populate('doctor', 'firstName lastName email')
      .populate('consultation')
      .populate('dispensedBy', 'firstName lastName');
    if (!prescription) return ApiResponse.error(res, 'Prescription not found.', 404);
    if (req.user.role === 'DOCTOR' && prescription.doctor._id.toString() !== req.user._id.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    if (req.user.role === 'PATIENT' && prescription.patient._id.toString() !== req.user._id.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    return ApiResponse.success(res, prescription);
  } catch (err) {
    next(err);
  }
};

const createPrescription = async (req, res, next) => {
  try {
    const { patientId, consultationId, medications, notes } = req.body;
    const prescription = await Prescription.create({
      patient: patientId,
      doctor: req.user._id,
      consultation: consultationId,
      medications: medications || [],
      notes,
    });
    const populated = await Prescription.findById(prescription._id)
      .populate('patient', 'firstName lastName email')
      .populate('doctor', 'firstName lastName email');
    return ApiResponse.success(res, populated, 'Prescription created.', 201);
  } catch (err) {
    next(err);
  }
};

const updatePrescription = async (req, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    if (!prescription) return ApiResponse.error(res, 'Prescription not found.', 404);
    if (prescription.doctor.toString() !== req.user._id.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    if (prescription.status !== 'pending') {
      return ApiResponse.error(res, 'Cannot update dispensed prescription.', 400);
    }
    const { medications, notes } = req.body;
    if (medications !== undefined) prescription.medications = medications;
    if (notes !== undefined) prescription.notes = notes;
    await prescription.save();
    const populated = await Prescription.findById(prescription._id)
      .populate('patient', 'firstName lastName email')
      .populate('doctor', 'firstName lastName email');
    return ApiResponse.success(res, populated, 'Prescription updated.');
  } catch (err) {
    next(err);
  }
};

const deletePrescription = async (req, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    if (!prescription) return ApiResponse.error(res, 'Prescription not found.', 404);
    if (prescription.status !== 'pending') {
      return ApiResponse.error(res, 'Cannot delete dispensed prescription.', 400);
    }
    await Prescription.findByIdAndDelete(req.params.id);
    return ApiResponse.success(res, null, 'Prescription deleted.');
  } catch (err) {
    next(err);
  }
};

const dispensePrescription = async (req, res, next) => {
  try {
    const prescription = await Prescription.findByIdAndUpdate(
      req.params.id,
      {
        status: 'dispensed',
        dispensedBy: req.user._id,
        dispensedAt: new Date(),
      },
      { new: true }
    ).populate('patient', 'firstName lastName').populate('doctor', 'firstName lastName').populate('dispensedBy', 'firstName lastName');
    if (!prescription) return ApiResponse.error(res, 'Prescription not found.', 404);
    return ApiResponse.success(res, prescription, 'Prescription dispensed.');
  } catch (err) {
    next(err);
  }
};

const getPrescriptionsByPatient = async (req, res, next) => {
  try {
    const prescriptions = await Prescription.find({ patient: req.params.patientId })
      .populate('doctor', 'firstName lastName email')
      .sort('-createdAt');
    return ApiResponse.success(res, prescriptions);
  } catch (err) {
    next(err);
  }
};

const getPrescriptionsByDoctor = async (req, res, next) => {
  try {
    const prescriptions = await Prescription.find({ doctor: req.params.doctorId })
      .populate('patient', 'firstName lastName email')
      .sort('-createdAt');
    return ApiResponse.success(res, prescriptions);
  } catch (err) {
    next(err);
  }
};

const getPrescriptionPdf = async (req, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patient', 'firstName lastName')
      .populate('doctor', 'firstName lastName');
    if (!prescription) return ApiResponse.error(res, 'Prescription not found.', 404);
    const result = await pdfGeneratorService.generatePrescriptionPDF(prescription);
    if (result.success && result.buffer) {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${result.filename || 'prescription.pdf'}"`);
      return res.send(result.buffer);
    }
    return ApiResponse.success(res, { success: result.success, message: result.success ? 'PDF generated' : 'PDF generation failed' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPrescriptions,
  getPrescriptionById,
  createPrescription,
  updatePrescription,
  deletePrescription,
  dispensePrescription,
  getPrescriptionsByPatient,
  getPrescriptionsByDoctor,
  getPrescriptionPdf,
};
