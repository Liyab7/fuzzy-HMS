const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { body, param } = require('express-validator');

router.use(protect);

router.get('/', departmentController.getDepartments);
router.get(
  '/:id',
  [param('id').isMongoId()],
  validate,
  departmentController.getDepartmentById
);
router.get(
  '/:id/staff',
  [param('id').isMongoId()],
  validate,
  departmentController.getDepartmentStaff
);

router.post(
  '/',
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'),
  [body('name').trim().notEmpty(), body('hospital').optional().isMongoId()],
  validate,
  departmentController.createDepartment
);

router.put(
  '/:id',
  [param('id').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'),
  departmentController.updateDepartment
);

router.delete(
  '/:id',
  [param('id').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'),
  departmentController.deleteDepartment
);

router.post(
  '/:id/assign-staff',
  [param('id').isMongoId(), body('userId').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'),
  departmentController.assignStaff
);

module.exports = router;
