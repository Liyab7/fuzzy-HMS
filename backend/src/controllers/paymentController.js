const crypto = require('crypto');
const Transaction = require('../models/Transaction');
const Payment = require('../models/Payment');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const paystackService = require('../services/paystackService');
const { ApiResponse } = require('../utils/apiResponse');
const logger = require('../utils/logger');

const initializePayment = async (req, res, next) => {
  try {
    const { amount, email, metadata = {} } = req.body;
    if (!amount || !email) {
      return ApiResponse.error(res, 'Amount and email are required.', 400);
    }
    const callbackUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/verify`;
    const data = await paystackService.initializeTransaction(email, amount, metadata, callbackUrl);
    await Transaction.create({
      reference: data.reference,
      amount,
      email,
      status: 'pending',
      metadata,
      authorizationUrl: data.authorization_url,
    });
    return ApiResponse.success(res, {
      authorization_url: data.authorization_url,
      reference: data.reference,
    });
  } catch (err) {
    logger.error('Initialize payment error');
    next(err);
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const { reference } = req.params;
    const data = await paystackService.verifyTransaction(reference);
    await Transaction.findOneAndUpdate(
      { reference },
      {
        status: data.status === 'success' ? 'success' : 'failed',
        paidAt: data.paid_at,
        channel: data.channel,
      }
    );
    if (data.status === 'success' && data.metadata) {
      const payment = await Payment.create({
        amount: data.amount / 100,
        currency: 'NGN',
        status: 'completed',
        paymentMethod: 'paystack',
        patient: data.metadata.patientId || req.user?._id,
        paidBy: data.metadata.patientId || req.user?._id,
        reference: data.reference,
        metadata: data.metadata,
        paidAt: new Date(),
      });
      if (data.metadata.type === 'appointment' && data.metadata.appointmentId) {
        await Appointment.findByIdAndUpdate(data.metadata.appointmentId, { payment: payment._id });
      }
      if (data.metadata.type === 'prescription' && data.metadata.prescriptionId) {
        await Prescription.findByIdAndUpdate(data.metadata.prescriptionId, { payment: payment._id });
      }
    }
    return ApiResponse.success(res, data);
  } catch (err) {
    logger.error('Verify payment error');
    next(err);
  }
};

const handleWebhook = async (req, res) => {
  const rawBody = Buffer.isBuffer(req.body) ? req.body : JSON.stringify(req.body);
  const hash = crypto
    .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY || '')
    .update(rawBody)
    .digest('hex');
  if (hash !== req.headers['x-paystack-signature']) {
    return res.sendStatus(401);
  }
  const event = typeof req.body === 'object' && !Buffer.isBuffer(req.body) ? req.body : JSON.parse(rawBody.toString());
  try {
    switch (event.event) {
      case 'charge.success':
        await Transaction.findOneAndUpdate(
          { reference: event.data.reference },
          { status: 'success', paidAt: event.data.paid_at }
        );
        break;
      case 'charge.failed':
        await Transaction.findOneAndUpdate(
          { reference: event.data.reference },
          { status: 'failed' }
        );
        break;
      default:
        break;
    }
  } catch (err) {
    logger.error('Webhook error');
  }
  res.sendStatus(200);
};

const getPaymentHistory = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'PATIENT') filter.paidBy = req.user._id;
    if (req.user.role === 'HOSPITAL_ADMIN' && req.user.hospital) {
      // Could filter by hospital through appointments etc.
    }
    const transactions = await Transaction.find(filter).sort('-createdAt').limit(100);
    return ApiResponse.success(res, transactions);
  } catch (err) {
    next(err);
  }
};

const getPatientPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ patient: req.params.patientId }).sort('-paidAt');
    return ApiResponse.success(res, payments);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  initializePayment,
  verifyPayment,
  handleWebhook,
  getPaymentHistory,
  getPatientPayments,
};
