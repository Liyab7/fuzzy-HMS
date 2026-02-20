const express = require('express');
const router = express.Router();
const prescriptionController = require('../controllers/prescriptionController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { body, param } = require('express-validator');

router.use(protect);

router.get('/', prescriptionController.getPrescriptions);
router.get('/patient/:patientId', [param('patientId').isMongoId()], validate, prescriptionController.getPrescriptionsByPatient);
router.get('/doctor/:doctorId', [param('doctorId').isMongoId()], validate, prescriptionController.getPrescriptionsByDoctor);
router.get('/:id/pdf', [param('id').isMongoId()], validate, prescriptionController.getPrescriptionPdf);
router.get('/:id', [param('id').isMongoId()], validate, prescriptionController.getPrescriptionById);

router.post(
  '/',
  [
    body('patientId').isMongoId(),
    body('medications').isArray(),
    body('consultationId').optional().isMongoId(),
  ],
  validate,
  restrictTo('DOCTOR'),
  prescriptionController.createPrescription
);

router.put('/:id', [param('id').isMongoId()], validate, prescriptionController.updatePrescription);
router.delete('/:id', [param('id').isMongoId()], validate, prescriptionController.deletePrescription);
router.put('/:id/dispense', [param('id').isMongoId()], validate, restrictTo('PHARMACIST'), prescriptionController.dispensePrescription);

module.exports = router;
