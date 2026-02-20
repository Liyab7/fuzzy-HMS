const AuditLog = require('../models/AuditLog');
const { ApiResponse } = require('../utils/apiResponse');

const getAuditLogs = async (req, res, next) => {
  try {
    const { user: userId, resource, resourceId, action, startDate, endDate, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (userId) filter.user = userId;
    if (resource) filter.resource = resource;
    if (resourceId) filter.resourceId = resourceId;
    if (action) filter.action = action;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    if (req.user.role === 'HOSPITAL_ADMIN' && req.user.hospital) {
      filter['details.hospital'] = req.user.hospital;
    }

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .populate('user', 'firstName lastName email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit, 10))
        .lean(),
      AuditLog.countDocuments(filter),
    ]);

    return ApiResponse.success(res, { logs, total, page: parseInt(page, 10), limit: parseInt(limit, 10) });
  } catch (err) {
    next(err);
  }
};

const createAuditLog = async (req, res, next) => {
  try {
    const { action, resource, resourceId, details } = req.body;
    const log = await AuditLog.create({
      user: req.user._id,
      action,
      resource,
      resourceId,
      details: details || {},
      ip: req.ip || req.connection?.remoteAddress,
      userAgent: req.get('User-Agent'),
    });
    return ApiResponse.success(res, log, 'Audit log created.', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Compliance summary: counts of critical actions and recent activity
 */
const getComplianceSummary = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const match = {};
    if (startDate) match.createdAt = { ...match.createdAt, $gte: new Date(startDate) };
    if (endDate) match.createdAt = { ...match.createdAt, $lte: new Date(endDate) };

    const [byAction, byResource, totalCount] = await Promise.all([
      AuditLog.aggregate([
        { $match: match },
        { $group: { _id: '$action', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      AuditLog.aggregate([
        { $match: match },
        { $group: { _id: '$resource', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      AuditLog.countDocuments(match),
    ]);

    return ApiResponse.success(res, {
      byAction,
      byResource,
      totalEvents: totalCount,
      period: { startDate: match.createdAt?.$gte, endDate: match.createdAt?.$lte },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAuditLogs,
  createAuditLog,
  getComplianceSummary,
};
