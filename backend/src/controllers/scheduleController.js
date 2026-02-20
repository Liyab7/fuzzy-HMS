const Schedule = require('../models/Schedule');
const { ApiResponse } = require('../utils/apiResponse');

const getSchedules = async (req, res, next) => {
  try {
    const filter = {};
    if ((req.user.role === 'HOSPITAL_ADMIN' || req.user.role === 'CARE_COORDINATOR' || req.user.role === 'LAB_TECHNICIAN') && req.user.hospital) filter.hospital = req.user.hospital;
    if (req.query.staffId) filter.staff = req.query.staffId;
    if (req.query.startDate || req.query.endDate) {
      filter.date = {};
      if (req.query.startDate) filter.date.$gte = new Date(req.query.startDate);
      if (req.query.endDate) filter.date.$lte = new Date(req.query.endDate);
    } else if (req.query.date) {
      const d = new Date(req.query.date);
      filter.date = { $gte: new Date(d.setHours(0, 0, 0, 0)), $lte: new Date(d.setHours(23, 59, 59, 999)) };
    }
    const schedules = await Schedule.find(filter).populate('staff', 'firstName lastName').populate('hospital', 'name').populate('department', 'name').sort({ date: 1, startTime: 1 });
    return ApiResponse.success(res, schedules);
  } catch (err) {
    next(err);
  }
};

const createSchedule = async (req, res, next) => {
  try {
    const schedule = await Schedule.create({
      ...req.body,
      hospital: req.body.hospital || req.user.hospital,
    });
    const populated = await Schedule.findById(schedule._id).populate('staff', 'firstName lastName').populate('hospital', 'name').populate('department', 'name');
    return ApiResponse.success(res, populated, 'Schedule created.', 201);
  } catch (err) {
    next(err);
  }
};

const updateSchedule = async (req, res, next) => {
  try {
    const schedule = await Schedule.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('staff', 'firstName lastName')
      .populate('hospital', 'name')
      .populate('department', 'name');
    if (!schedule) return ApiResponse.error(res, 'Schedule not found.', 404);
    return ApiResponse.success(res, schedule, 'Schedule updated.');
  } catch (err) {
    next(err);
  }
};

const deleteSchedule = async (req, res, next) => {
  try {
    const schedule = await Schedule.findByIdAndDelete(req.params.id);
    if (!schedule) return ApiResponse.error(res, 'Schedule not found.', 404);
    return ApiResponse.success(res, null, 'Schedule deleted.');
  } catch (err) {
    next(err);
  }
};

const getStaffSchedules = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = { staff: req.params.staffId };
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    const schedules = await Schedule.find(filter).populate('hospital', 'name').populate('department', 'name').sort({ date: 1, startTime: 1 });
    return ApiResponse.success(res, schedules);
  } catch (err) {
    next(err);
  }
};

const bulkUpdate = async (req, res, next) => {
  try {
    const { schedules } = req.body;
    if (!Array.isArray(schedules)) return ApiResponse.error(res, 'schedules array required.', 400);
    const results = await Promise.all(
      schedules.map((s) =>
        Schedule.findByIdAndUpdate(s.id, { startTime: s.startTime, endTime: s.endTime, shiftType: s.shiftType, isAvailable: s.isAvailable }, { new: true })
      )
    );
    return ApiResponse.success(res, { updated: results.filter(Boolean).length }, 'Schedules updated.');
  } catch (err) {
    next(err);
  }
};

const getAvailableSlots = async (req, res, next) => {
  try {
    const { doctorId, date } = req.query;
    const schedules = await Schedule.find({
      staff: doctorId,
      date: new Date(date),
      isAvailable: true,
    }).sort('startTime');
    const slots = schedules.map((s) => ({ startTime: s.startTime, endTime: s.endTime }));
    return ApiResponse.success(res, slots);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getSchedules,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  getStaffSchedules,
  bulkUpdate,
  getAvailableSlots,
};
