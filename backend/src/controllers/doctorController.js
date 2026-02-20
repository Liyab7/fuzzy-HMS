const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { ApiResponse } = require('../utils/apiResponse');

const getDoctors = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'HOSPITAL_ADMIN' && req.user.hospital) {
      filter.hospital = req.user.hospital;
    }
    const doctors = await Doctor.find(filter)
      .populate('user', 'firstName lastName email phone profilePicture')
      .populate('hospital', 'name code')
      .populate('department', 'name')
      .sort('user.firstName');
    return ApiResponse.success(res, doctors);
  } catch (err) {
    next(err);
  }
};

const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.params.id })
      .populate('user', 'firstName lastName email phone profilePicture')
      .populate('hospital', 'name code')
      .populate('department', 'name');
    const d = doctor || (await Doctor.findById(req.params.id).populate('user').populate('hospital').populate('department'));
    if (!d) return ApiResponse.error(res, 'Doctor not found.', 404);
    if (req.user.role === 'HOSPITAL_ADMIN' && d.hospital?.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    return ApiResponse.success(res, d);
  } catch (err) {
    next(err);
  }
};

const updateDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.params.id });
    const d = doctor || (await Doctor.findById(req.params.id));
    if (!d) return ApiResponse.error(res, 'Doctor not found.', 404);
    const { specialization, licenseNumber, qualifications, consultationFee, department, isAcceptingPatients } = req.body;
    if (specialization !== undefined) d.specialization = specialization;
    if (licenseNumber !== undefined) d.licenseNumber = licenseNumber;
    if (qualifications !== undefined) d.qualifications = qualifications;
    if (consultationFee !== undefined) d.consultationFee = consultationFee;
    if (department !== undefined) d.department = department;
    if (isAcceptingPatients !== undefined) d.isAcceptingPatients = isAcceptingPatients;
    await d.save();
    const populated = await Doctor.findById(d._id).populate('user', 'firstName lastName email phone').populate('hospital', 'name').populate('department', 'name');
    return ApiResponse.success(res, populated, 'Doctor updated.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getDoctors, getDoctorById, updateDoctor };
