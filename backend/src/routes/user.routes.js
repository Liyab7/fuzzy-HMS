const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { body, param } = require('express-validator');
const { uploadSingle } = require('../middleware/upload.middleware');

router.use(protect);

router.get('/', restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'), userController.getUsers);
router.get('/role/:role', restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'CARE_COORDINATOR', 'LAB_TECHNICIAN', 'PHARMACIST'), userController.getUsersByRole);
router.post('/bulk-schedule-update', restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'), userController.bulkScheduleUpdate);

router.get(
  '/:id',
  [param('id').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE', 'LAB_TECHNICIAN', 'PHARMACIST', 'CARE_COORDINATOR', 'PATIENT'),
  userController.getUserById
);

router.post(
  '/',
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'),
  [
    body('email').isEmail().normalizeEmail(),
    body('password').optional().isLength({ min: 6 }),
    body('firstName').trim().notEmpty(),
    body('lastName').trim().notEmpty(),
    body('role').isIn(['HOSPITAL_ADMIN', 'DOCTOR', 'NURSE', 'LAB_TECHNICIAN', 'PHARMACIST', 'CARE_COORDINATOR', 'PATIENT']),
  ],
  validate,
  userController.createUser
);

router.put(
  '/:id',
  [param('id').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'),
  userController.updateUser
);

router.delete(
  '/:id',
  [param('id').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'),
  userController.deleteUser
);

router.put(
  '/:id/profile-picture',
  [param('id').isMongoId()],
  validate,
  uploadSingle('profilePicture'),
  userController.updateProfilePicture
);

module.exports = router;
