const Admission = require('../models/Admission');
const Bed = require('../models/Bed');
const Patient = require('../models/Patient');
const Visit = require('../models/Visit');
const { ApiResponse } = require('../utils/apiResponse');
const { audit } = require('../utils/auditLogger');

/** List admissions with filters */
const getAdmissions = async (req, res, next) => {
  try {
    const { patientId, hospitalId, status, wardId, startDate, endDate, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (req.user.role === 'HOSPITAL_ADMIN' && req.user.hospital) filter.hospital = req.user.hospital;
    if (hospitalId) filter.hospital = hospitalId;
    if (patientId) filter.patient = patientId;
    if (status) filter.status = status;
    if (wardId) filter.ward = wardId;
    if (startDate || endDate) {
      filter.admissionDate = {};
      if (startDate) filter.admissionDate.$gte = new Date(startDate);
      if (endDate) filter.admissionDate.$lte = new Date(endDate);
    }
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [admissions, total] = await Promise.all([
      Admission.find(filter)
        .populate('patient', 'pvid firstName lastName phone')
        .populate('bed', 'bedNumber')
        .populate('room', 'name')
        .populate('ward', 'name')
        .populate('admittingDoctor', 'firstName lastName')
        .populate('hospital', 'name')
        .skip(skip)
        .limit(parseInt(limit, 10))
        .sort({ admissionDate: -1 }),
      Admission.countDocuments(filter),
    ]);
    return ApiResponse.success(res, { admissions, total, page: parseInt(page, 10), limit: parseInt(limit, 10) });
  } catch (err) {
    next(err);
  }
};

/** Get single admission */
const getAdmissionById = async (req, res, next) => {
  try {
    const admission = await Admission.findById(req.params.id)
      .populate('patient')
      .populate('bed', 'bedNumber')
      .populate('room', 'name')
      .populate('ward', 'name')
      .populate('admittingDoctor', 'firstName lastName')
      .populate('hospital', 'name')
      .populate('visit')
      .populate('dischargePrescription');
    if (!admission) return ApiResponse.error(res, 'Admission not found.', 404);
    if (req.user.role === 'HOSPITAL_ADMIN' && admission.hospital._id.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    return ApiResponse.success(res, admission);
  } catch (err) {
    next(err);
  }
};

/** Admit patient: doctor initiates, assign ward/room/bed */
const createAdmission = async (req, res, next) => {
  try {
    const { patientId, visitId, bedId, wardId, roomId, admissionNotes, estimatedDischarge } = req.body;
    const patient = await Patient.findById(patientId);
    if (!patient) return ApiResponse.error(res, 'Patient not found.', 404);
    const hospitalId = patient.hospital || req.user.hospital;
    if (!hospitalId) return ApiResponse.error(res, 'Hospital context required.', 400);

    const bed = await Bed.findById(bedId);
    if (!bed) return ApiResponse.error(res, 'Bed not found.', 404);
    if (bed.hospital.toString() !== hospitalId.toString()) return ApiResponse.error(res, 'Bed does not belong to this facility.', 400);
    if (bed.status !== 'available') return ApiResponse.error(res, 'Bed is not available.', 400);

    const existing = await Admission.findOne({ patient: patientId, status: 'admitted' });
    if (existing) return ApiResponse.error(res, 'Patient is already admitted.', 400);

    const admission = await Admission.create({
      patient: patientId,
      hospital: hospitalId,
      ward: wardId || bed.ward,
      room: roomId || bed.room,
      bed: bedId,
      admittingDoctor: req.user._id,
      visit: visitId || undefined,
      admissionDate: new Date(),
      estimatedDischarge: estimatedDischarge ? new Date(estimatedDischarge) : undefined,
      admissionNotes,
      status: 'admitted',
    });

    await Bed.findByIdAndUpdate(bedId, { status: 'occupied' });
    if (visitId) {
      await Visit.findByIdAndUpdate(visitId, {
        status: 'admission',
        isInpatient: true,
        admission: admission._id,
        updatedBy: req.user._id,
      });
    }

    await audit(req, {
      action: 'create',
      resource: 'Admission',
      resourceId: admission._id.toString(),
      details: { patientId, bedId },
    });
    const populated = await Admission.findById(admission._id)
      .populate('patient', 'pvid firstName lastName')
      .populate('bed', 'bedNumber')
      .populate('room', 'name')
      .populate('ward', 'name')
      .populate('admittingDoctor', 'firstName lastName');
    return ApiResponse.success(res, populated, 'Patient admitted.', 201);
  } catch (err) {
    next(err);
  }
};

/** Add daily note */
const addDailyNote = async (req, res, next) => {
  try {
    const { date, note, bloodPressure, heartRate, temperature, weight } = req.body;
    const admission = await Admission.findById(req.params.id);
    if (!admission) return ApiResponse.error(res, 'Admission not found.', 404);
    if (admission.status !== 'admitted') return ApiResponse.error(res, 'Admission is not active.', 400);

    admission.dailyNotes = admission.dailyNotes || [];
    admission.dailyNotes.push({
      date: date ? new Date(date) : new Date(),
      note,
      recordedBy: req.user._id,
      vitals: { bloodPressure, heartRate, temperature, weight },
    });
    await admission.save();
    await audit(req, { action: 'add_daily_note', resource: 'Admission', resourceId: admission._id.toString() });
    const populated = await Admission.findById(admission._id).populate('patient', 'pvid firstName lastName');
    return ApiResponse.success(res, populated, 'Daily note added.');
  } catch (err) {
    next(err);
  }
};

/** Discharge: final bill settlement, discharge summary, bed release */
const discharge = async (req, res, next) => {
  try {
    const { dischargeSummary, dischargePrescriptionId } = req.body;
    const admission = await Admission.findById(req.params.id);
    if (!admission) return ApiResponse.error(res, 'Admission not found.', 404);
    if (admission.status !== 'admitted') return ApiResponse.error(res, 'Patient is not currently admitted.', 400);

    admission.actualDischarge = new Date();
    admission.status = 'discharged';
    admission.dischargeSummary = dischargeSummary;
    admission.dischargePrescription = dischargePrescriptionId;
    await admission.save();

    await Bed.findByIdAndUpdate(admission.bed, { status: 'available' });
    await Visit.findByIdAndUpdate(admission.visit, {
      status: 'discharged',
      checkOutTime: admission.actualDischarge,
      updatedBy: req.user._id,
    });

    await audit(req, {
      action: 'discharge',
      resource: 'Admission',
      resourceId: admission._id.toString(),
      details: { patientId: admission.patient },
    });
    const populated = await Admission.findById(admission._id)
      .populate('patient', 'pvid firstName lastName')
      .populate('bed', 'bedNumber')
      .populate('admittingDoctor', 'firstName lastName');
    return ApiResponse.success(res, populated, 'Patient discharged.');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAdmissions,
  getAdmissionById,
  createAdmission,
  addDailyNote,
  discharge,
};
