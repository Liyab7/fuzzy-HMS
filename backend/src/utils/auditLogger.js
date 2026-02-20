const AuditLog = require('../models/AuditLog');
const logger = require('./logger');

/**
 * Create an audit log entry. Call from controllers after important actions.
 * Does not throw; failures are logged.
 */
const audit = async (req, { action, resource, resourceId, details = {}, userId } = {}) => {
  try {
    const uid = userId ?? req?.user?._id;
    await AuditLog.create({
      user: uid,
      action,
      resource,
      resourceId,
      details,
      ip: req?.ip || req?.connection?.remoteAddress,
      userAgent: req?.get ? req.get('User-Agent') : undefined,
    });
  } catch (err) {
    logger.error('Audit log failed');
  }
};

module.exports = { audit };
