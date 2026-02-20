const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Nurse = require('../models/Nurse');
const LabTechnician = require('../models/LabTechnician');
const Pharmacist = require('../models/Pharmacist');
const CareCoordinator = require('../models/CareCoordinator');
const { ApiResponse, AppError } = require('../utils/apiResponse');
const { hashPassword } = require('../utils/hashPassword');
const logger = require('../utils/logger');

const getUsers = async (req, res, next) => {
  try {
    const { role, hospital, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (hospital) filter.hospital = hospital;
    if (search) {
      filter.$or = [
        { firstName: new RegExp(search, 'i') },
        { lastName: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
      ];
    }
    if (req.user.role === 'HOSPITAL_ADMIN' && req.user.hospital) {
      filter.hospital = req.user.hospital;
    }
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [users, total] = await Promise.all([
      User.find(filter).populate('hospital', 'name code').populate('department', 'name').skip(skip).limit(parseInt(limit, 10)).sort('-createdAt').select('-password -refreshToken'),
      User.countDocuments(filter),
    ]);
    return ApiResponse.success(res, { users, total, page: parseInt(page, 10), limit: parseInt(limit, 10) });
  } catch (err) {
    next(err);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).populate('hospital', 'name code').populate('department', 'name').select('-password -refreshToken -passwordResetToken -passwordResetExpires');
    if (!user) {
      return ApiResponse.error(res, 'User not found.', 404);
    }
    if (req.user.role === 'HOSPITAL_ADMIN' && user.hospital?.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    return ApiResponse.success(res, user);
  } catch (err) {
    next(err);
  }
};

const createUser = async (req, res, next) => {
  try {
    const { email, password, role, firstName, lastName, phone, hospital, department } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return ApiResponse.error(res, 'Email already in use.', 400);
    }
    const user = await User.create({
      email: email.toLowerCase(),
      password: password || 'ChangeMe123!',
      role,
      firstName,
      lastName,
      phone,
      hospital: hospital || (req.user.role === 'HOSPITAL_ADMIN' ? req.user.hospital : undefined),
      department,
    });
    if (user.role === 'PATIENT') {
      await Patient.create({ user: user._id });
    }
    if (user.role === 'DOCTOR') {
      await Doctor.create({ user: user._id, hospital: user.hospital });
    }
    if (user.role === 'NURSE') {
      await Nurse.create({ user: user._id, hospital: user.hospital });
    }
    if (user.role === 'LAB_TECHNICIAN') {
      await LabTechnician.create({ user: user._id, hospital: user.hospital });
    }
    if (user.role === 'PHARMACIST') {
      await Pharmacist.create({ user: user._id, hospital: user.hospital });
    }
    if (user.role === 'CARE_COORDINATOR') {
      await CareCoordinator.create({ user: user._id, hospital: user.hospital });
    }
    const u = await User.findById(user._id).populate('hospital', 'name code').populate('department', 'name').select('-password -refreshToken');
    return ApiResponse.success(res, u, 'User created.', 201);
  } catch (err) {
    next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { firstName, lastName, phone, hospital, department, isActive } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return ApiResponse.error(res, 'User not found.', 404);
    }
    if (req.user.role === 'HOSPITAL_ADMIN' && user.hospital?.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (phone !== undefined) user.phone = phone;
    if (hospital !== undefined) user.hospital = hospital;
    if (department !== undefined) user.department = department;
    if (isActive !== undefined) user.isActive = isActive;
    await user.save();
    const u = await User.findById(user._id).populate('hospital', 'name code').populate('department', 'name').select('-password -refreshToken');
    return ApiResponse.success(res, u, 'User updated.');
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return ApiResponse.error(res, 'User not found.', 404);
    }
    if (req.user.role === 'HOSPITAL_ADMIN' && user.hospital?.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    user.isActive = false;
    await user.save({ validateBeforeSave: false });
    return ApiResponse.success(res, null, 'User deactivated.');
  } catch (err) {
    next(err);
  }
};

const updateProfilePicture = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return ApiResponse.error(res, 'User not found.', 404);
    }
    if (req.user._id.toString() !== user._id.toString() && req.user.role !== 'SUPER_ADMIN' && req.user.role !== 'HOSPITAL_ADMIN') {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    if (!req.file && !req.body.profilePicture) {
      return ApiResponse.error(res, 'No image provided.', 400);
    }
    user.profilePicture = req.body.profilePicture || (req.file && req.file.path) || (req.file && req.file.filename);
    await user.save();
    return ApiResponse.success(res, { profilePicture: user.profilePicture }, 'Profile picture updated.');
  } catch (err) {
    next(err);
  }
};

const getUsersByRole = async (req, res, next) => {
  try {
    const filter = { role: req.params.role };
    if (req.user.role === 'HOSPITAL_ADMIN' && req.user.hospital) {
      filter.hospital = req.user.hospital;
    }
    const users = await User.find(filter).populate('hospital', 'name code').populate('department', 'name').select('-password -refreshToken').sort('firstName');
    return ApiResponse.success(res, users);
  } catch (err) {
    next(err);
  }
};

const bulkScheduleUpdate = async (req, res, next) => {
  try {
    const { schedules } = req.body;
    if (!Array.isArray(schedules) || schedules.length === 0) {
      return ApiResponse.error(res, 'schedules array required.', 400);
    }
    const Schedule = require('../models/Schedule');
    const operations = schedules.map((s) => ({
      updateOne: {
        filter: { _id: s.id },
        update: { $set: { startTime: s.startTime, endTime: s.endTime, shiftType: s.shiftType, isAvailable: s.isAvailable } },
      },
    }));
    const result = await Schedule.bulkWrite(operations);
    return ApiResponse.success(res, { modified: result.modifiedCount }, 'Schedules updated.');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  updateProfilePicture,
  getUsersByRole,
  bulkScheduleUpdate,
};
