const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { body, param } = require('express-validator');

router.post(
  '/initialize',
  [body('amount').isNumeric(), body('email').isEmail().normalizeEmail(), body('metadata').optional().isObject()],
  validate,
  paymentController.initializePayment
);

router.get('/verify/:reference', [param('reference').notEmpty()], validate, paymentController.verifyPayment);

// Webhook is mounted in server.js with express.raw() for signature verification

router.get('/history', protect, paymentController.getPaymentHistory);
router.get('/patient/:patientId', [param('patientId').isMongoId()], validate, protect, paymentController.getPatientPayments);

module.exports = router;
