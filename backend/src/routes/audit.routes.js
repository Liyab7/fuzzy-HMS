const express = require('express');
const router = express.Router();
const auditController = require('../controllers/auditController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { body } = require('express-validator');

router.use(protect);
router.use(restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'));

router.get('/', auditController.getAuditLogs);
router.get('/compliance-summary', auditController.getComplianceSummary);

router.post(
  '/',
  [body('action').notEmpty(), body('resource').notEmpty(), body('resourceId').optional(), body('details').optional().isObject()],
  validate,
  auditController.createAuditLog
);

module.exports = router;
