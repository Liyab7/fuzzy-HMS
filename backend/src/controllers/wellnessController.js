const WellnessProgram = require('../models/WellnessProgram');
const WellnessActivity = require('../models/WellnessActivity');
const WellnessResource = require('../models/WellnessResource');
const { Reward, RewardClaim } = require('../models/Reward');
const mongoose = require('mongoose');
const { ApiResponse } = require('../utils/apiResponse');

// Programs
const getPrograms = async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.user.hospital) filter.hospital = req.user.hospital;
    const programs = await WellnessProgram.find(filter).populate('coordinator', 'firstName lastName').populate('hospital', 'name').sort('-startDate');
    return ApiResponse.success(res, programs);
  } catch (err) {
    next(err);
  }
};

const createProgram = async (req, res, next) => {
  try {
    const program = await WellnessProgram.create({
      ...req.body,
      coordinator: req.body.coordinator || req.user._id,
      hospital: req.body.hospital || req.user.hospital,
    });
    return ApiResponse.success(res, program, 'Program created.', 201);
  } catch (err) {
    next(err);
  }
};

const updateProgram = async (req, res, next) => {
  try {
    const program = await WellnessProgram.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!program) return ApiResponse.error(res, 'Program not found.', 404);
    return ApiResponse.success(res, program, 'Program updated.');
  } catch (err) {
    next(err);
  }
};

// Participants (enroll)
const enrollParticipant = async (req, res, next) => {
  try {
    const { patientId } = req.body;
    const program = await WellnessProgram.findById(req.params.id);
    if (!program) return ApiResponse.error(res, 'Program not found.', 404);
    if (!program.participants) program.participants = [];
    if (program.participants.includes(patientId)) {
      return ApiResponse.error(res, 'Already enrolled.', 400);
    }
    program.participants = program.participants.concat(patientId);
    await program.save();
    return ApiResponse.success(res, program, 'Participant enrolled.', 201);
  } catch (err) {
    next(err);
  }
};

const getParticipants = async (req, res, next) => {
  try {
    const program = await WellnessProgram.findById(req.params.id).populate('participants', 'firstName lastName email');
    if (!program) return ApiResponse.error(res, 'Program not found.', 404);
    return ApiResponse.success(res, program.participants || []);
  } catch (err) {
    next(err);
  }
};

// Activities
const createActivity = async (req, res, next) => {
  try {
    const activity = await WellnessActivity.create({
      ...req.body,
      participant: req.body.participantId || req.user._id,
    });
    return ApiResponse.success(res, activity, 'Activity recorded.', 201);
  } catch (err) {
    next(err);
  }
};

const completeActivity = async (req, res, next) => {
  try {
    const activity = await WellnessActivity.findByIdAndUpdate(req.params.id, { completedAt: new Date() }, { new: true });
    if (!activity) return ApiResponse.error(res, 'Activity not found.', 404);
    return ApiResponse.success(res, activity, 'Activity completed.');
  } catch (err) {
    next(err);
  }
};

const getActivities = async (req, res, next) => {
  try {
    const { limit = 20, programId } = req.query;
    const filter = {};
    if (programId) {
      filter.program = programId;
    } else if (req.user.hospital) {
      const programs = await WellnessProgram.find({ hospital: req.user.hospital }).select('_id').lean();
      filter.program = { $in: programs.map((p) => p._id) };
    }
    const activities = await WellnessActivity.find(filter)
      .populate('program', 'name')
      .populate('participant', 'firstName lastName')
      .sort('-createdAt')
      .limit(parseInt(limit, 10))
      .lean();
    return ApiResponse.success(res, activities);
  } catch (err) {
    next(err);
  }
};

// Rewards
const getRewards = async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.user.hospital) filter.hospital = req.user.hospital;
    const rewards = await Reward.find(filter).populate('hospital', 'name').sort('pointsRequired');
    return ApiResponse.success(res, rewards);
  } catch (err) {
    next(err);
  }
};

const createReward = async (req, res, next) => {
  try {
    const reward = await Reward.create({
      ...req.body,
      hospital: req.body.hospital || req.user.hospital,
    });
    return ApiResponse.success(res, reward, 'Reward created.', 201);
  } catch (err) {
    next(err);
  }
};

const claimReward = async (req, res, next) => {
  try {
    const claim = await RewardClaim.create({
      reward: req.params.id,
      user: req.user._id,
    });
    return ApiResponse.success(res, claim, 'Reward claim submitted.', 201);
  } catch (err) {
    next(err);
  }
};

// Resources
const getResources = async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.query.programId) filter.program = req.query.programId;
    const resources = await WellnessResource.find(filter).populate('program', 'name').sort('-createdAt');
    return ApiResponse.success(res, resources);
  } catch (err) {
    next(err);
  }
};

const createResource = async (req, res, next) => {
  try {
    const resource = await WellnessResource.create({
      ...req.body,
      hospital: req.body.hospital || req.user.hospital,
    });
    return ApiResponse.success(res, resource, 'Resource created.', 201);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPrograms,
  createProgram,
  updateProgram,
  enrollParticipant,
  getParticipants,
  createActivity,
  completeActivity,
  getActivities,
  getRewards,
  createReward,
  claimReward,
  getResources,
  createResource,
};
