const express = require('express');
const router = express.Router();
const hospitalController = require('../controllers/hospitalController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { body, param } = require('express-validator');

router.use(protect);

router.get('/', hospitalController.getHospitals);
router.get(
  '/:id',
  [param('id').isMongoId()],
  validate,
  hospitalController.getHospitalById
);
router.get(
  '/:id/stats',
  [param('id').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'),
  hospitalController.getHospitalStats
);

router.post(
  '/',
  restrictTo('SUPER_ADMIN'),
  [body('name').trim().notEmpty(), body('code').optional().trim()],
  validate,
  hospitalController.createHospital
);

router.put(
  '/:id',
  [param('id').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'),
  hospitalController.updateHospital
);

router.delete(
  '/:id',
  [param('id').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN'),
  hospitalController.deleteHospital
);

router.post(
  '/:id/assign-admin',
  [param('id').isMongoId(), body('adminId').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN'),
  hospitalController.assignAdmin
);

module.exports = router;
