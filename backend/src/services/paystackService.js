const axios = require('axios');
const paystackConfig = require('../config/paystack');
const logger = require('../utils/logger');

const api = axios.create({
  baseURL: paystackConfig.baseUrl,
  headers: {
    Authorization: `Bearer ${paystackConfig.secretKey}`,
    'Content-Type': 'application/json',
  },
});

const initializeTransaction = async (email, amount, metadata = {}, callbackUrl) => {
  if (!paystackConfig.isConfigured()) {
    throw new Error('Paystack is not configured. Set PAYSTACK_SECRET_KEY.');
  }
  const amountInKobo = Math.round(amount * 100);
  const { data } = await api.post('/transaction/initialize', {
    email,
    amount: amountInKobo,
    metadata,
    callback_url: callbackUrl || `${process.env.FRONTEND_URL}/payment/verify`,
  });
  if (!data.status) {
    throw new Error(data.message || 'Failed to initialize transaction');
  }
  return data.data;
};

const verifyTransaction = async (reference) => {
  if (!paystackConfig.isConfigured()) {
    throw new Error('Paystack is not configured.');
  }
  const { data } = await api.get(`/transaction/verify/${reference}`);
  if (!data.status) {
    throw new Error(data.message || 'Verification failed');
  }
  return data.data;
};

module.exports = { initializeTransaction, verifyTransaction };
