const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { param } = require('express-validator');

router.use(protect);

router.get('/', doctorController.getDoctors);
router.get(
  '/:id',
  [param('id').isMongoId()],
  validate,
  doctorController.getDoctorById
);
router.put(
  '/:id',
  [param('id').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR'),
  doctorController.updateDoctor
);

module.exports = router;
