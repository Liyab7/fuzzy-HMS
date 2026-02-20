const express = require('express');
const router = express.Router();
const wellnessController = require('../controllers/wellnessController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { body, param } = require('express-validator');

router.use(protect);

router.get('/programs', wellnessController.getPrograms);
router.post('/programs', [body('name').notEmpty(), body('startDate').isISO8601(), body('hospital').optional().isMongoId()], validate, restrictTo('CARE_COORDINATOR', 'SUPER_ADMIN', 'HOSPITAL_ADMIN'), wellnessController.createProgram);
router.put('/programs/:id', [param('id').isMongoId()], validate, wellnessController.updateProgram);

router.post('/programs/:id/enroll', [param('id').isMongoId(), body('patientId').isMongoId()], validate, wellnessController.enrollParticipant);
router.get('/programs/:id/participants', [param('id').isMongoId()], validate, wellnessController.getParticipants);

router.get('/activities', wellnessController.getActivities);
router.post('/activities', [body('program').isMongoId(), body('activityType').notEmpty(), body('participantId').optional().isMongoId()], validate, wellnessController.createActivity);
router.put('/activities/:id/complete', [param('id').isMongoId()], validate, wellnessController.completeActivity);

router.get('/rewards', wellnessController.getRewards);
router.post('/rewards', [body('name').notEmpty(), body('pointsRequired').isNumeric(), body('hospital').optional().isMongoId()], validate, restrictTo('CARE_COORDINATOR', 'HOSPITAL_ADMIN'), wellnessController.createReward);
router.post('/rewards/:id/claim', [param('id').isMongoId()], validate, wellnessController.claimReward);

router.get('/resources', wellnessController.getResources);
router.post('/resources', [body('title').notEmpty(), body('hospital').optional().isMongoId()], validate, restrictTo('CARE_COORDINATOR', 'HOSPITAL_ADMIN'), wellnessController.createResource);

module.exports = router;
