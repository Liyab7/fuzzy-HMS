const Department = require('../models/Department');
const User = require('../models/User');
const { ApiResponse } = require('../utils/apiResponse');

const getDepartments = async (req, res, next) => {
  try {
    const filter = {};
    if ((req.user.role === 'HOSPITAL_ADMIN' || req.user.role === 'DOCTOR' || req.user.role === 'CARE_COORDINATOR' || req.user.role === 'LAB_TECHNICIAN') && req.user.hospital) {
      filter.hospital = req.user.hospital;
    }
    if (req.query.hospital) filter.hospital = req.query.hospital;
    const departments = await Department.find(filter).populate('hospital', 'name code').populate('head', 'firstName lastName').sort('name');
    return ApiResponse.success(res, departments);
  } catch (err) {
    next(err);
  }
};

const getDepartmentById = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id).populate('hospital', 'name code').populate('head', 'firstName lastName email');
    if (!department) {
      return ApiResponse.error(res, 'Department not found.', 404);
    }
    if (req.user.role === 'HOSPITAL_ADMIN' && department.hospital?.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    return ApiResponse.success(res, department);
  } catch (err) {
    next(err);
  }
};

const createDepartment = async (req, res, next) => {
  try {
    const hospitalId = req.body.hospital || req.user.hospital;
    if (!hospitalId && req.user.role !== 'SUPER_ADMIN') {
      return ApiResponse.error(res, 'Hospital is required.', 400);
    }
    const department = await Department.create({ ...req.body, hospital: hospitalId });
    const populated = await Department.findById(department._id).populate('hospital', 'name').populate('head', 'firstName lastName');
    return ApiResponse.success(res, populated, 'Department created.', 201);
  } catch (err) {
    next(err);
  }
};

const updateDepartment = async (req, res, next) => {
  try {
    const department = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('hospital', 'name').populate('head', 'firstName lastName');
    if (!department) {
      return ApiResponse.error(res, 'Department not found.', 404);
    }
    if (req.user.role === 'HOSPITAL_ADMIN' && department.hospital?.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    return ApiResponse.success(res, department, 'Department updated.');
  } catch (err) {
    next(err);
  }
};

const deleteDepartment = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      return ApiResponse.error(res, 'Department not found.', 404);
    }
    if (req.user.role === 'HOSPITAL_ADMIN' && department.hospital?.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    department.isActive = false;
    await department.save({ validateBeforeSave: false });
    return ApiResponse.success(res, null, 'Department deactivated.');
  } catch (err) {
    next(err);
  }
};

const assignStaff = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const department = await Department.findById(req.params.id);
    if (!department) {
      return ApiResponse.error(res, 'Department not found.', 404);
    }
    const user = await User.findByIdAndUpdate(userId, { department: department._id }, { new: true });
    if (!user) {
      return ApiResponse.error(res, 'User not found.', 404);
    }
    return ApiResponse.success(res, user, 'Staff assigned to department.');
  } catch (err) {
    next(err);
  }
};

const getDepartmentStaff = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      return ApiResponse.error(res, 'Department not found.', 404);
    }
    const staff = await User.find({ department: department._id }).select('-password -refreshToken').populate('hospital', 'name');
    return ApiResponse.success(res, staff);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  assignStaff,
  getDepartmentStaff,
};
