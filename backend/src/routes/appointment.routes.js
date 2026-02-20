const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { body, param } = require('express-validator');

router.use(protect);

router.get('/', appointmentController.getAppointments);
router.get('/doctor/:doctorId', [param('doctorId').isMongoId()], validate, appointmentController.getDoctorAppointments);
router.get('/patient/:patientId', [param('patientId').isMongoId()], validate, appointmentController.getPatientAppointments);
router.get(
  '/:id',
  [param('id').isMongoId()],
  validate,
  appointmentController.getAppointmentById
);

router.post(
  '/',
  [
    body('patientId').optional().isMongoId(),
    body('doctorId').isMongoId(),
    body('hospitalId').optional().isMongoId(),
    body('appointmentDate').isISO8601(),
    body('appointmentTime').notEmpty(),
    body('type').optional().isIn(['consultation', 'follow-up', 'emergency', 'video-call']),
    body('reason').optional().trim(),
  ],
  validate,
  appointmentController.createAppointment
);

router.put(
  '/:id',
  [param('id').isMongoId()],
  validate,
  appointmentController.updateAppointment
);

router.delete(
  '/:id',
  [param('id').isMongoId()],
  validate,
  appointmentController.deleteAppointment
);

router.put(
  '/:id/status',
  [param('id').isMongoId(), body('status').isIn(['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'])],
  validate,
  appointmentController.updateStatus
);

router.post(
  '/:id/reassign',
  [param('id').isMongoId(), body('doctorId').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'),
  appointmentController.reassignAppointment
);

router.post(
  '/:id/start-consultation',
  [param('id').isMongoId()],
  validate,
  restrictTo('DOCTOR'),
  appointmentController.startConsultation
);

module.exports = router;
