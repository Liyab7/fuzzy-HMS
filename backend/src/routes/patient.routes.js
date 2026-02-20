const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { body, param } = require('express-validator');
const { uploadSingle } = require('../middleware/upload.middleware');

router.use(protect);

router.get('/', restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE', 'CARE_COORDINATOR', 'LAB_TECHNICIAN', 'PHARMACIST'), patientController.getPatients);
router.get(
  '/:id',
  [param('id').isMongoId()],
  validate,
  patientController.getPatientById
);
router.get(
  '/:id/medical-history',
  [param('id').isMongoId()],
  validate,
  patientController.getMedicalHistory
);
router.get(
  '/:id/family-doctor',
  [param('id').isMongoId()],
  validate,
  patientController.getFamilyDoctor
);

router.post(
  '/',
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'CARE_COORDINATOR'),
  [
    body('email').isEmail().normalizeEmail(),
    body('firstName').trim().notEmpty(),
    body('lastName').trim().notEmpty(),
    body('password').optional().isLength({ min: 6 }),
  ],
  validate,
  patientController.createPatient
);

router.put(
  '/:id',
  [param('id').isMongoId()],
  validate,
  patientController.updatePatient
);

router.delete(
  '/:id',
  [param('id').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'),
  patientController.deletePatient
);

router.post(
  '/:id/vital-signs',
  [param('id').isMongoId()],
  validate,
  restrictTo('DOCTOR', 'NURSE', 'CARE_COORDINATOR'),
  patientController.addVitalSigns
);

router.post(
  '/:id/documents',
  [param('id').isMongoId(), body('type').optional().trim(), body('url').optional()],
  validate,
  uploadSingle('document'),
  patientController.addDocument
);

router.post(
  '/:id/assign-family-doctor',
  [param('id').isMongoId(), body('doctorId').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'CARE_COORDINATOR', 'DOCTOR'),
  patientController.assignFamilyDoctor
);

module.exports = router;
