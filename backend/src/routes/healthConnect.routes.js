const express = require('express');
const router = express.Router();
const healthConnectController = require('../controllers/healthConnectController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { body, param } = require('express-validator');

router.use(protect);

router.get('/plans', healthConnectController.getPlans);
router.post('/plans', [body('name').notEmpty(), body('premium').isNumeric(), body('hospital').optional().isMongoId()], validate, restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'), healthConnectController.createPlan);
router.put('/plans/:id', [param('id').isMongoId()], validate, healthConnectController.updatePlan);

router.get('/members', healthConnectController.getMembers);
router.post('/members', [body('planId').isMongoId(), body('patientId').isMongoId(), body('memberId').optional().trim()], validate, restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'), healthConnectController.enrollMember);
router.get('/members/:id', [param('id').isMongoId()], validate, healthConnectController.getMemberById);

router.get('/claims', healthConnectController.getClaims);
router.post('/claims', [body('member').isMongoId(), body('patient').isMongoId(), body('amount').isNumeric(), body('type').optional().trim()], validate, healthConnectController.createClaim);
router.put('/claims/:id/process', [param('id').isMongoId()], validate, restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'), healthConnectController.processClaim);
router.put('/claims/:id/approve', [param('id').isMongoId()], validate, restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'), healthConnectController.approveClaim);
router.put('/claims/:id/reject', [param('id').isMongoId(), body('rejectionReason').optional().trim()], validate, restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'), healthConnectController.rejectClaim);

router.post('/verify-coverage', [body('memberId').notEmpty()], validate, healthConnectController.verifyCoverage);

module.exports = router;
