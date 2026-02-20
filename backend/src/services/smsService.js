const logger = require('../utils/logger');

const sendSMS = async (to, message) => {
  if (!process.env.SMS_API_KEY) {
    logger.warn('SMS not configured. Set SMS_API_KEY.');
    return { success: false, message: 'SMS not configured' };
  }
  try {
    // Placeholder: integrate with Twilio or other provider
    // const client = require('twilio')(accountSid, authToken);
    // await client.messages.create({ body: message, from: process.env.SMS_SENDER, to });
    logger.info('SMS send requested');
    return { success: true };
  } catch (err) {
    logger.error('SMS send error');
    return { success: false, error: err.message };
  }
};

module.exports = { sendSMS };
