const express = require('express');
const router = express.Router();
const videoCallController = require('../controllers/videoCallController');
const { protect } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { body, param } = require('express-validator');

router.use(protect);

router.post(
  '/',
  [body('appointmentId').isMongoId()],
  validate,
  videoCallController.createVideoCall
);

router.get('/:id', [param('id').isMongoId()], validate, videoCallController.getVideoCallById);
router.put('/:id/end', [param('id').isMongoId()], validate, videoCallController.endVideoCall);
router.get('/appointment/:appointmentId', [param('appointmentId').isMongoId()], validate, videoCallController.getVideoCallByAppointment);

module.exports = router;
