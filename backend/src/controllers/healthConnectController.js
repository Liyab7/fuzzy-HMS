const HealthPlan = require('../models/HealthPlan');
const HealthPlanMember = require('../models/HealthPlanMember');
const Claim = require('../models/Claim');
const { ApiResponse } = require('../utils/apiResponse');

// Plans
const getPlans = async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.user.hospital) filter.hospital = req.user.hospital;
    const plans = await HealthPlan.find(filter).populate('hospital', 'name').sort('name');
    return ApiResponse.success(res, plans);
  } catch (err) {
    next(err);
  }
};

const createPlan = async (req, res, next) => {
  try {
    const plan = await HealthPlan.create({
      ...req.body,
      hospital: req.body.hospital || req.user.hospital,
    });
    return ApiResponse.success(res, plan, 'Plan created.', 201);
  } catch (err) {
    next(err);
  }
};

const updatePlan = async (req, res, next) => {
  try {
    const plan = await HealthPlan.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!plan) return ApiResponse.error(res, 'Plan not found.', 404);
    return ApiResponse.success(res, plan, 'Plan updated.');
  } catch (err) {
    next(err);
  }
};

// Members
const getMembers = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.hospital) filter.hospital = req.user.hospital;
    if (req.query.planId) filter.plan = req.query.planId;
    const members = await HealthPlanMember.find(filter).populate('plan', 'name premium').populate('patient', 'firstName lastName email').populate('hospital', 'name').sort('-enrollmentDate');
    return ApiResponse.success(res, members);
  } catch (err) {
    next(err);
  }
};

const enrollMember = async (req, res, next) => {
  try {
    const { planId, patientId, memberId } = req.body;
    const member = await HealthPlanMember.create({
      plan: planId,
      patient: patientId,
      memberId: memberId || `M${Date.now()}`,
      hospital: req.user.hospital,
    });
    const populated = await HealthPlanMember.findById(member._id).populate('plan', 'name').populate('patient', 'firstName lastName');
    return ApiResponse.success(res, populated, 'Member enrolled.', 201);
  } catch (err) {
    next(err);
  }
};

const getMemberById = async (req, res, next) => {
  try {
    const member = await HealthPlanMember.findById(req.params.id).populate('plan', 'name premium benefits coverageAmount').populate('patient', 'firstName lastName email phone').populate('hospital', 'name');
    if (!member) return ApiResponse.error(res, 'Member not found.', 404);
    return ApiResponse.success(res, member);
  } catch (err) {
    next(err);
  }
};

// Claims
const getClaims = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.hospital) filter.hospital = req.user.hospital;
    if (req.query.patientId) filter.patient = req.query.patientId;
    if (req.query.status) filter.status = req.query.status;
    const claims = await Claim.find(filter)
      .populate({ path: 'member', populate: { path: 'plan', select: 'name coverageAmount' } })
      .populate('patient', 'firstName lastName email phone')
      .populate('hospital', 'name')
      .sort('-createdAt');
    return ApiResponse.success(res, claims);
  } catch (err) {
    next(err);
  }
};

const createClaim = async (req, res, next) => {
  try {
    const claim = await Claim.create({
      ...req.body,
      hospital: req.body.hospital || req.user.hospital,
    });
    const populated = await Claim.findById(claim._id).populate('member').populate('patient', 'firstName lastName');
    return ApiResponse.success(res, populated, 'Claim submitted.', 201);
  } catch (err) {
    next(err);
  }
};

const processClaim = async (req, res, next) => {
  try {
    const claim = await Claim.findByIdAndUpdate(
      req.params.id,
      { status: 'processing', processedBy: req.user._id, processedAt: new Date() },
      { new: true }
    ).populate('member').populate('patient', 'firstName lastName');
    if (!claim) return ApiResponse.error(res, 'Claim not found.', 404);
    return ApiResponse.success(res, claim, 'Claim processing.');
  } catch (err) {
    next(err);
  }
};

const approveClaim = async (req, res, next) => {
  try {
    const claim = await Claim.findByIdAndUpdate(
      req.params.id,
      { status: 'approved', processedBy: req.user._id, processedAt: new Date() },
      { new: true }
    ).populate('member').populate('patient', 'firstName lastName');
    if (!claim) return ApiResponse.error(res, 'Claim not found.', 404);
    return ApiResponse.success(res, claim, 'Claim approved.');
  } catch (err) {
    next(err);
  }
};

const rejectClaim = async (req, res, next) => {
  try {
    const { rejectionReason } = req.body;
    const claim = await Claim.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected', processedBy: req.user._id, processedAt: new Date(), rejectionReason },
      { new: true }
    ).populate('member').populate('patient', 'firstName lastName');
    if (!claim) return ApiResponse.error(res, 'Claim not found.', 404);
    return ApiResponse.success(res, claim, 'Claim rejected.');
  } catch (err) {
    next(err);
  }
};

const verifyCoverage = async (req, res, next) => {
  try {
    const { memberId } = req.body;
    const member = await HealthPlanMember.findOne({ memberId, hospital: req.user.hospital, status: 'active' })
      .populate('plan', 'name premium coverageAmount benefits')
      .populate('patient', 'firstName lastName');
    if (!member) return ApiResponse.error(res, 'Member not found or inactive.', 404);
    return ApiResponse.success(res, member);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPlans,
  createPlan,
  updatePlan,
  getMembers,
  enrollMember,
  getMemberById,
  getClaims,
  createClaim,
  processClaim,
  approveClaim,
  rejectClaim,
  verifyCoverage,
};
