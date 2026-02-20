const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect, optionalAuth } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { body, param } = require('express-validator');
const { authLimiter } = require('../middleware/rateLimiter.middleware');

router.post(
  '/register',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('firstName').trim().notEmpty(),
    body('lastName').trim().notEmpty(),
    body('role').optional().isIn(['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE', 'LAB_TECHNICIAN', 'PHARMACIST', 'CARE_COORDINATOR', 'PATIENT']),
  ],
  validate,
  authController.register
);

router.post(
  '/login',
  authLimiter,
  [body('email').isEmail().normalizeEmail(), body('password').notEmpty()],
  validate,
  authController.login
);

router.post('/logout', optionalAuth, authController.logout);

router.post('/refresh-token', authController.refreshToken);

router.post(
  '/forgot-password',
  authLimiter,
  [body('email').isEmail().normalizeEmail()],
  validate,
  authController.forgotPassword
);

router.post(
  '/reset-password/:token',
  [param('token').notEmpty(), body('password').isLength({ min: 6 })],
  validate,
  authController.resetPassword
);

router.post(
  '/verify-email/:token',
  [param('token').notEmpty()],
  validate,
  authController.verifyEmail
);

router.get('/me', protect, authController.me);

module.exports = router;
