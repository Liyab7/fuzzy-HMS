const mongoose = require('mongoose');
const Patient = require('../models/Patient');
const User = require('../models/User');
const { ApiResponse } = require('../utils/apiResponse');

/** Generate next PVID for a facility (e.g. PVID-2024-00001) */
const generatePvid = async (hospitalId) => {
  const year = new Date().getFullYear();
  const prefix = `PVID-${year}-`;
  const last = await Patient.findOne({ hospital: hospitalId, pvid: new RegExp(`^${prefix}`) }).sort({ pvid: -1 }).select('pvid').lean();
  const nextNum = last && last.pvid ? parseInt(last.pvid.replace(prefix, ''), 10) + 1 : 1;
  return `${prefix}${String(nextNum).padStart(5, '0')}`;
};

const getPatients = async (req, res, next) => {
  try {
    const { search, pvid, phone, dob, insuranceId, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (req.user.role === 'HOSPITAL_ADMIN' && req.user.hospital) {
      filter.hospital = req.user.hospital;
    }
    if (pvid) filter.pvid = new RegExp(pvid, 'i');
    if (phone) filter.phone = new RegExp(phone.replace(/\D/g, ''), 'i');
    if (insuranceId) filter.insuranceId = new RegExp(insuranceId, 'i');
    if (dob) filter.dateOfBirth = new Date(dob);
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      const orConditions = [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { pvid: searchRegex },
        { phone: searchRegex },
        { email: searchRegex },
        { insuranceId: searchRegex },
      ];
      const users = await User.find({
        role: 'PATIENT',
        $or: [
          { firstName: searchRegex },
          { lastName: searchRegex },
          { email: searchRegex },
          { phone: searchRegex },
        ],
      }).select('_id');
      if (users.length) orConditions.push({ user: { $in: users.map((u) => u._id) } });
      filter.$or = orConditions;
    }
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [patients, total] = await Promise.all([
      Patient.find(filter)
        .populate('user', 'firstName lastName email phone')
        .populate('familyDoctor', 'firstName lastName')
        .populate('hospital', 'name')
        .skip(skip)
        .limit(parseInt(limit, 10))
        .sort('-createdAt'),
      Patient.countDocuments(filter),
    ]);
    return ApiResponse.success(res, { patients, total, page: parseInt(page, 10), limit: parseInt(limit, 10) });
  } catch (err) {
    next(err);
  }
};

const getPatientById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const hospitalFilter = req.user.role === 'HOSPITAL_ADMIN' && req.user.hospital ? { hospital: req.user.hospital } : {};
    let patient = await Patient.findOne({ user: id, ...hospitalFilter })
      .populate('user', 'firstName lastName email phone profilePicture')
      .populate('familyDoctor', 'firstName lastName')
      .populate('hospital', 'name');
    if (!patient) {
      if (mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === id) {
        patient = await Patient.findOne({ _id: id, ...hospitalFilter })
          .populate('user', 'firstName lastName email phone profilePicture')
          .populate('familyDoctor', 'firstName lastName')
          .populate('hospital', 'name');
      }
      if (!patient) {
        patient = await Patient.findOne({ pvid: id, ...hospitalFilter })
          .populate('user', 'firstName lastName email phone profilePicture')
          .populate('familyDoctor', 'firstName lastName')
          .populate('hospital', 'name');
      }
    }
    if (!patient) return ApiResponse.error(res, 'Patient not found.', 404);
    return ApiResponse.success(res, patient);
  } catch (err) {
    next(err);
  }
};

const createPatient = async (req, res, next) => {
  try {
    const {
      email,
      password,
      firstName,
      lastName,
      phone,
      dateOfBirth,
      gender,
      bloodGroup,
      hospital,
      pvid,
      oldPatientId,
      address,
      emergencyContact,
      insuranceProvider,
      insuranceId,
    } = req.body;
    const facilityId = hospital || req.user?.hospital;
    let userId = null;
    if (email) {
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) return ApiResponse.error(res, 'Email already in use.', 400);
      const user = await User.create({
        email: email.toLowerCase(),
        password: password || 'ChangeMe123!',
        role: 'PATIENT',
        firstName,
        lastName,
        phone,
        hospital: facilityId,
      });
      userId = user._id;
    }
    const finalPvid = pvid || (facilityId ? await generatePvid(facilityId) : undefined);
    if (finalPvid && facilityId) {
      const existing = await Patient.findOne({ pvid: finalPvid, hospital: facilityId });
      if (existing) return ApiResponse.error(res, 'PVID already exists for this facility.', 400);
    }
    const patient = await Patient.create({
      user: userId,
      pvid: finalPvid,
      oldPatientId: oldPatientId || undefined,
      firstName: userId ? undefined : firstName,
      lastName: userId ? undefined : lastName,
      phone: userId ? undefined : phone,
      email: userId ? undefined : (email && email.toLowerCase()),
      dateOfBirth,
      gender,
      bloodGroup,
      address,
      emergencyContact,
      insuranceProvider,
      insuranceId,
      hospital: facilityId,
    });
    const populated = await Patient.findById(patient._id)
      .populate('user', 'firstName lastName email phone')
      .populate('hospital', 'name');
    return ApiResponse.success(res, populated, 'Patient created.', 201);
  } catch (err) {
    next(err);
  }
};

const updatePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ user: req.params.id }).populate('user');
    let p = patient;
    if (!p) p = await Patient.findById(req.params.id).populate('user');
    if (!p) return ApiResponse.error(res, 'Patient not found.', 404);
    if (req.user.role === 'HOSPITAL_ADMIN' && p.hospital?.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    const { dateOfBirth, gender, bloodGroup, allergies, emergencyContact, insuranceProvider, insuranceId, familyDoctor, firstName, lastName, phone, address } = req.body;
    if (dateOfBirth !== undefined) p.dateOfBirth = dateOfBirth;
    if (gender !== undefined) p.gender = gender;
    if (bloodGroup !== undefined) p.bloodGroup = bloodGroup;
    if (allergies !== undefined) p.allergies = allergies;
    if (emergencyContact !== undefined) p.emergencyContact = emergencyContact;
    if (insuranceProvider !== undefined) p.insuranceProvider = insuranceProvider;
    if (insuranceId !== undefined) p.insuranceId = insuranceId;
    if (familyDoctor !== undefined) p.familyDoctor = familyDoctor;
    if (address !== undefined) p.address = address;
    if (firstName !== undefined) {
      if (p.user) p.user.firstName = firstName;
      else p.firstName = firstName;
    }
    if (lastName !== undefined) {
      if (p.user) p.user.lastName = lastName;
      else p.lastName = lastName;
    }
    if (phone !== undefined) {
      if (p.user) p.user.phone = phone;
      else p.phone = phone;
    }
    await p.save();
    if (p.user) await p.user.save();
    const populated = await Patient.findById(p._id).populate('user', 'firstName lastName email phone').populate('familyDoctor', 'firstName lastName').populate('hospital', 'name');
    return ApiResponse.success(res, populated, 'Patient updated.');
  } catch (err) {
    next(err);
  }
};

const deletePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ user: req.params.id });
    const p = patient || (await Patient.findById(req.params.id));
    if (!p) return ApiResponse.error(res, 'Patient not found.', 404);
    if (req.user.role === 'HOSPITAL_ADMIN' && p.hospital?.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    await User.findByIdAndUpdate(p.user, { isActive: false });
    return ApiResponse.success(res, null, 'Patient deactivated.');
  } catch (err) {
    next(err);
  }
};

const getMedicalHistory = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ user: req.params.id }).select('medicalHistory');
    const p = patient || (await Patient.findById(req.params.id).select('medicalHistory'));
    if (!p) return ApiResponse.error(res, 'Patient not found.', 404);
    return ApiResponse.success(res, p.medicalHistory || []);
  } catch (err) {
    next(err);
  }
};

const addVitalSigns = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ user: req.params.id });
    const p = patient || (await Patient.findById(req.params.id));
    if (!p) return ApiResponse.error(res, 'Patient not found.', 404);
    p.vitalSigns = p.vitalSigns || [];
    p.vitalSigns.push({
      ...req.body,
      recordedBy: req.user._id,
    });
    await p.save();
    return ApiResponse.success(res, p.vitalSigns[p.vitalSigns.length - 1], 'Vital signs added.', 201);
  } catch (err) {
    next(err);
  }
};

const addDocument = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ user: req.params.id });
    const p = patient || (await Patient.findById(req.params.id));
    if (!p) return ApiResponse.error(res, 'Patient not found.', 404);
    p.documents = p.documents || [];
    p.documents.push({
      type: req.body.type || 'document',
      url: req.body.url || (req.file && req.file.path),
      name: req.body.name || req.file?.originalname,
    });
    await p.save();
    return ApiResponse.success(res, p.documents[p.documents.length - 1], 'Document added.', 201);
  } catch (err) {
    next(err);
  }
};

const getFamilyDoctor = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ user: req.params.id }).populate('familyDoctor', 'firstName lastName email phone');
    const p = patient || (await Patient.findById(req.params.id).populate('familyDoctor', 'firstName lastName email phone'));
    if (!p) return ApiResponse.error(res, 'Patient not found.', 404);
    return ApiResponse.success(res, p.familyDoctor || null);
  } catch (err) {
    next(err);
  }
};

const assignFamilyDoctor = async (req, res, next) => {
  try {
    const { doctorId } = req.body;
    const patient = await Patient.findOne({ user: req.params.id });
    const p = patient || (await Patient.findById(req.params.id));
    if (!p) return ApiResponse.error(res, 'Patient not found.', 404);
    p.familyDoctor = doctorId;
    await p.save();
    const populated = await Patient.findById(p._id).populate('familyDoctor', 'firstName lastName email');
    return ApiResponse.success(res, populated.familyDoctor, 'Family doctor assigned.');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
  getMedicalHistory,
  addVitalSigns,
  addDocument,
  getFamilyDoctor,
  assignFamilyDoctor,
};
