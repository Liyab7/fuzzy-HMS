const express = require('express');
const router = express.Router();
const flowBoardController = require('../controllers/flowBoardController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { param, body } = require('express-validator');

router.use(protect);

router.get(
  '/',
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE', 'BILLING_OFFICER', 'RECORDS_OFFICER', 'CARE_COORDINATOR'),
  flowBoardController.getFlowBoard
);

router.get(
  '/:id',
  [param('id').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE', 'BILLING_OFFICER', 'RECORDS_OFFICER', 'CARE_COORDINATOR'),
  flowBoardController.getVisitById
);

router.post(
  '/',
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE', 'RECORDS_OFFICER', 'CARE_COORDINATOR'),
  [
    body('patientId').optional().isMongoId(),
    body('appointmentId').optional().isMongoId(),
    body('hospitalId').optional().isMongoId(),
    body('providerId').optional().isMongoId(),
    body('reason').optional().trim(),
    body('visitType').optional().isIn(['new-patient', 'review', 'emergency', 'walk-in']),
    body('examRoom').optional().trim(),
    body('roomId').optional().isMongoId(),
  ],
  validate,
  flowBoardController.createVisit
);

router.patch(
  '/:id/status',
  [param('id').isMongoId(), body('status').isIn(['arrived', 'waiting', 'in-consultation', 'lab-ordered', 'lab-completed', 'pharmacy-pending', 'checked-out', 'admission', 'discharged'])],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE', 'BILLING_OFFICER', 'RECORDS_OFFICER', 'CARE_COORDINATOR'),
  flowBoardController.updateVisitStatus
);

module.exports = router;
