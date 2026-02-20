const Hospital = require('../models/Hospital');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const HealthPlanMember = require('../models/HealthPlanMember');
const Claim = require('../models/Claim');
const { ApiResponse } = require('../utils/apiResponse');

const getHospitals = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'HOSPITAL_ADMIN' && req.user.hospital) {
      filter._id = req.user.hospital;
    }
    const hospitals = await Hospital.find(filter).populate('admin', 'firstName lastName email').sort('name');
    return ApiResponse.success(res, hospitals);
  } catch (err) {
    next(err);
  }
};

const getHospitalById = async (req, res, next) => {
  try {
    const hospital = await Hospital.findById(req.params.id).populate('admin', 'firstName lastName email');
    if (!hospital) {
      return ApiResponse.error(res, 'Hospital not found.', 404);
    }
    if (req.user.role === 'HOSPITAL_ADMIN' && hospital._id.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    return ApiResponse.success(res, hospital);
  } catch (err) {
    next(err);
  }
};

const createHospital = async (req, res, next) => {
  try {
    const hospital = await Hospital.create(req.body);
    return ApiResponse.success(res, hospital, 'Hospital created.', 201);
  } catch (err) {
    next(err);
  }
};

const updateHospital = async (req, res, next) => {
  try {
    const hospital = await Hospital.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!hospital) {
      return ApiResponse.error(res, 'Hospital not found.', 404);
    }
    if (req.user.role === 'HOSPITAL_ADMIN' && hospital._id.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    return ApiResponse.success(res, hospital, 'Hospital updated.');
  } catch (err) {
    next(err);
  }
};

const deleteHospital = async (req, res, next) => {
  try {
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      return ApiResponse.error(res, 'Hospital not found.', 404);
    }
    hospital.isActive = false;
    await hospital.save({ validateBeforeSave: false });
    return ApiResponse.success(res, null, 'Hospital deactivated.');
  } catch (err) {
    next(err);
  }
};

const getHospitalStats = async (req, res, next) => {
  try {
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      return ApiResponse.error(res, 'Hospital not found.', 404);
    }
    if (req.user.role === 'HOSPITAL_ADMIN' && hospital._id.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    const monthStart = new Date(todayStart.getFullYear(), todayStart.getMonth(), 1);
    const monthEnd = new Date(todayStart.getFullYear(), todayStart.getMonth() + 1, 0, 23, 59, 59, 999);
    const [staffCount, appointmentCount, todayAppointments, membersCount, activeClaimsCount, claimsPaidResult] = await Promise.all([
      User.countDocuments({ hospital: hospital._id, isActive: true }),
      Appointment.countDocuments({ hospital: hospital._id }),
      Appointment.countDocuments({
        hospital: hospital._id,
        appointmentDate: { $gte: todayStart, $lt: todayEnd },
        status: { $in: ['pending', 'confirmed'] },
      }),
      HealthPlanMember.countDocuments({ hospital: hospital._id }),
      Claim.countDocuments({ hospital: hospital._id, status: { $in: ['submitted', 'processing'] } }),
      Claim.aggregate([
        {
          $match: {
            hospital: hospital._id,
            status: { $in: ['approved', 'paid'] },
            $or: [{ processedAt: { $gte: monthStart, $lte: monthEnd } }, { updatedAt: { $gte: monthStart, $lte: monthEnd } }],
          },
        },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]).then((r) => r[0] || { total: 0 }),
    ]);
    return ApiResponse.success(res, {
      staffCount,
      appointmentCount,
      todayAppointments,
      membersCount,
      activeClaimsCount,
      claimsPaidThisMonth: claimsPaidResult.total,
    });
  } catch (err) {
    next(err);
  }
};

const assignAdmin = async (req, res, next) => {
  try {
    const { adminId } = req.body;
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      return ApiResponse.error(res, 'Hospital not found.', 404);
    }
    const user = await User.findById(adminId);
    if (!user) {
      return ApiResponse.error(res, 'User not found.', 404);
    }
    if (user.role !== 'HOSPITAL_ADMIN') {
      return ApiResponse.error(res, 'User must have HOSPITAL_ADMIN role.', 400);
    }
    hospital.admin = adminId;
    user.hospital = hospital._id;
    await Promise.all([hospital.save(), user.save()]);
    return ApiResponse.success(res, await Hospital.findById(hospital._id).populate('admin', 'firstName lastName email'), 'Admin assigned.');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getHospitals,
  getHospitalById,
  createHospital,
  updateHospital,
  deleteHospital,
  getHospitalStats,
  assignAdmin,
};
