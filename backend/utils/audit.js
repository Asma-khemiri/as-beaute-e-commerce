const AuditLog = require('../models/AuditLog');

module.exports = async function audit(req, action, entity, entityId) {
  try {
    await AuditLog.create({
      user: req.user?._id,
      action,
      entity,
      entityId,
      ip: req.ip,
    });
  } catch (e) {
    console.warn('Audit log failed:', e.message);
  }
};