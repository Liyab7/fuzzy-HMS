const logger = require('../utils/logger');

let transporter = null;

const initTransporter = () => {
  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    try {
      const nodemailer = require('nodemailer');
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587', 10),
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
    } catch (err) {
      logger.warn('Nodemailer not configured. Install nodemailer to send emails.');
    }
  }
};

const sendEmail = async (to, subject, html, text) => {
  if (!transporter) {
    initTransporter();
  }
  if (!transporter) {
    logger.warn('Email not sent - no transporter configured');
    return { success: false, message: 'Email not configured' };
  }
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      html: html || text,
      text,
    });
    logger.info('Email sent');
    return { success: true };
  } catch (err) {
    logger.error('Email send error');
    return { success: false, error: err.message };
  }
};

const sendVerificationEmail = async (email, token) => {
  const url = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/auth/verify-email/${token}`;
  return sendEmail(
    email,
    'Verify your email - Premier Care',
    `Please verify your email by clicking: <a href="${url}">${url}</a>`,
    `Please verify your email by visiting: ${url}`
  );
};

const sendPasswordResetEmail = async (email, token) => {
  const url = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/auth/reset-password/${token}`;
  return sendEmail(
    email,
    'Reset your password - Premier Care',
    `Reset password: <a href="${url}">${url}</a>. Link expires in 1 hour.`,
    `Reset password: ${url}. Link expires in 1 hour.`
  );
};

module.exports = { sendEmail, sendVerificationEmail, sendPasswordResetEmail, initTransporter };
