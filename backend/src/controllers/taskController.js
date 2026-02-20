const Task = require('../models/Task');
const { ApiResponse } = require('../utils/apiResponse');

const getTasks = async (req, res, next) => {
  try {
    const { status, assignedTo, assignedBy, priority, hospital, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (req.user.role === 'CARE_COORDINATOR' && !assignedTo) {
      filter.$or = [{ assignedTo: req.user._id }, { assignedBy: req.user._id }];
    } else if (req.user.role !== 'SUPER_ADMIN' && req.user.role !== 'HOSPITAL_ADMIN') {
      filter.assignedTo = req.user._id;
    }
    if (assignedTo) filter.assignedTo = assignedTo;
    if (assignedBy) filter.assignedBy = assignedBy;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (hospital || (req.user.hospital && req.user.role !== 'SUPER_ADMIN')) {
      filter.hospital = hospital || req.user.hospital;
    }
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('assignedTo', 'firstName lastName email')
        .populate('assignedBy', 'firstName lastName')
        .populate('relatedPatient', 'firstName lastName')
        .populate('relatedAppointment')
        .populate('hospital', 'name')
        .sort({ dueDate: 1, createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit, 10)),
      Task.countDocuments(filter),
    ]);
    return ApiResponse.success(res, { tasks, total, page: parseInt(page, 10), limit: parseInt(limit, 10) });
  } catch (err) {
    next(err);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'firstName lastName email')
      .populate('assignedBy', 'firstName lastName email')
      .populate('relatedPatient', 'firstName lastName email')
      .populate('relatedAppointment')
      .populate('hospital', 'name');
    if (!task) return ApiResponse.error(res, 'Task not found.', 404);
    if (req.user.role !== 'SUPER_ADMIN' && req.user.role !== 'HOSPITAL_ADMIN' && req.user.role !== 'CARE_COORDINATOR') {
      if (task.assignedTo._id.toString() !== req.user._id.toString()) {
        return ApiResponse.error(res, 'Forbidden.', 403);
      }
    }
    return ApiResponse.success(res, task);
  } catch (err) {
    next(err);
  }
};

const createTask = async (req, res, next) => {
  try {
    const { title, description, assignedTo, dueDate, priority, relatedPatient, relatedAppointment, hospitalId } = req.body;
    const task = await Task.create({
      title,
      description,
      assignedTo,
      assignedBy: req.user._id,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      priority: priority || 'medium',
      relatedPatient,
      relatedAppointment,
      hospital: hospitalId || req.user.hospital,
    });
    const populated = await Task.findById(task._id)
      .populate('assignedTo', 'firstName lastName email')
      .populate('assignedBy', 'firstName lastName')
      .populate('hospital', 'name');
    return ApiResponse.success(res, populated, 'Task created.', 201);
  } catch (err) {
    next(err);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return ApiResponse.error(res, 'Task not found.', 404);
    const { title, description, assignedTo, dueDate, priority, status } = req.body;
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (assignedTo !== undefined) task.assignedTo = assignedTo;
    if (dueDate !== undefined) task.dueDate = new Date(dueDate);
    if (priority !== undefined) task.priority = priority;
    if (status !== undefined) {
      task.status = status;
      if (status === 'completed') task.completedAt = new Date();
    }
    await task.save();
    const populated = await Task.findById(task._id)
      .populate('assignedTo', 'firstName lastName email')
      .populate('assignedBy', 'firstName lastName')
      .populate('relatedPatient', 'firstName lastName')
      .populate('hospital', 'name');
    return ApiResponse.success(res, populated, 'Task updated.');
  } catch (err) {
    next(err);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return ApiResponse.error(res, 'Task not found.', 404);
    return ApiResponse.success(res, null, 'Task deleted.');
  } catch (err) {
    next(err);
  }
};

const getMyTasks = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = { assignedTo: req.user._id };
    if (status) filter.status = status;
    const tasks = await Task.find(filter)
      .populate('assignedBy', 'firstName lastName')
      .populate('relatedPatient', 'firstName lastName')
      .sort({ dueDate: 1, createdAt: -1 });
    return ApiResponse.success(res, tasks);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getMyTasks,
};
