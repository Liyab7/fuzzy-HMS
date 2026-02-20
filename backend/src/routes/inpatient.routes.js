const express = require('express');
const router = express.Router();
const inpatientController = require('../controllers/inpatientController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { param, body } = require('express-validator');

router.use(protect);

router.get(
  '/',
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE', 'RECORDS_OFFICER'),
  inpatientController.getAdmissions
);

router.get(
  '/:id',
  [param('id').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE', 'RECORDS_OFFICER'),
  inpatientController.getAdmissionById
);

router.post(
  '/',
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR'),
  [
    body('patientId').isMongoId(),
    body('bedId').isMongoId(),
    body('visitId').optional().isMongoId(),
    body('wardId').optional().isMongoId(),
    body('roomId').optional().isMongoId(),
    body('admissionNotes').optional().trim(),
    body('estimatedDischarge').optional().isISO8601(),
  ],
  validate,
  inpatientController.createAdmission
);

router.post(
  '/:id/daily-notes',
  [param('id').isMongoId(), body('note').trim().notEmpty(), body('date').optional().isISO8601(), body('bloodPressure').optional().trim(), body('heartRate').optional().isNumeric(), body('temperature').optional().isNumeric(), body('weight').optional().isNumeric()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE'),
  inpatientController.addDailyNote
);

router.patch(
  '/:id/discharge',
  [param('id').isMongoId(), body('dischargeSummary').optional().trim(), body('dischargePrescriptionId').optional().isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR'),
  inpatientController.discharge
);

module.exports = router;
