const express = require('express');
const router = express.Router();
const billingController = require('../controllers/billingController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { param, body } = require('express-validator');

router.use(protect);

router.get(
  '/',
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'BILLING_OFFICER', 'ACCOUNTS_FINANCE', 'DOCTOR', 'NURSE'),
  billingController.getInvoices
);

router.get(
  '/:id',
  [param('id').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'BILLING_OFFICER', 'ACCOUNTS_FINANCE', 'DOCTOR', 'NURSE'),
  billingController.getInvoiceById
);

router.post(
  '/',
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'BILLING_OFFICER'),
  [
    body('patientId').isMongoId(),
    body('visitId').optional().isMongoId(),
    body('admissionId').optional().isMongoId(),
    body('hospitalId').optional().isMongoId(),
    body('items').optional().isArray(),
    body('discount').optional().isNumeric(),
    body('tax').optional().isNumeric(),
    body('notes').optional().trim(),
  ],
  validate,
  billingController.createInvoice
);

router.post(
  '/:id/items',
  [param('id').isMongoId(), body('description').optional().trim(), body('quantity').optional().isInt({ min: 1 }), body('unitPrice').optional().isNumeric(), body('category').optional().trim(), body('servicePriceId').optional().isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'BILLING_OFFICER'),
  billingController.addInvoiceItem
);

router.patch(
  '/:id/issue',
  [param('id').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'BILLING_OFFICER'),
  billingController.issueInvoice
);

router.post(
  '/:id/allocate-payment',
  [param('id').isMongoId(), body('paymentId').isMongoId(), body('amount').optional().isNumeric()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'BILLING_OFFICER', 'ACCOUNTS_FINANCE'),
  billingController.allocatePayment
);

router.post(
  '/:id/refund',
  [param('id').isMongoId(), body('amount').optional().isNumeric(), body('reason').optional().trim()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'BILLING_OFFICER', 'ACCOUNTS_FINANCE'),
  billingController.processRefund
);

module.exports = router;
