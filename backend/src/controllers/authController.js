const crypto = require('crypto');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const { ApiResponse } = require('../utils/apiResponse');
const { hashPassword, comparePassword } = require('../utils/hashPassword');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/generateToken');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../services/emailService');
const { audit } = require('../utils/auditLogger');

const isProduction = process.env.NODE_ENV === 'production';

const authCookieOptions = (maxAgeSeconds) => ({
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'strict' : 'lax',
  path: '/api',
  maxAge: maxAgeSeconds * 1000,
});

const register = async (req, res, next) => {
  try {
    const { email, password, role, firstName, lastName, phone, hospital, department } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return ApiResponse.error(res, 'Email already registered.', 400);
    }
    const user = await User.create({
      email: email.toLowerCase(),
      password,
      role: role || 'PATIENT',
      firstName,
      lastName,
      phone,
      hospital: hospital || undefined,
      department: department || undefined,
    });
    if (user.role === 'PATIENT') {
      await Patient.create({ user: user._id });
    }
    if (user.role === 'DOCTOR') {
      await Doctor.create({ user: user._id, hospital: hospital || user.hospital });
    }
    const token = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = crypto.createHash('sha256').update(token).digest('hex');
    user.passwordResetExpires = Date.now() + 24 * 60 * 60 * 1000;
    await user.save({ validateBeforeSave: false });
    await sendVerificationEmail(user.email, token);
    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });
    const u = await User.findById(user._id).select('-password -refreshToken -passwordResetToken -passwordResetExpires');
    const accessMaxAge = 7 * 24 * 60 * 60;
    const refreshMaxAge = 30 * 24 * 60 * 60;
    res.cookie('accessToken', accessToken, authCookieOptions(accessMaxAge));
    res.cookie('refreshToken', refreshToken, authCookieOptions(refreshMaxAge));
    return ApiResponse.success(
      res,
      { user: u, expiresIn: process.env.JWT_EXPIRE || '7d' },
      'Registration successful.',
      201
    );
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await comparePassword(password, user.password))) {
      if (user) {
        user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
        await user.save({ validateBeforeSave: false });
      }
      return ApiResponse.error(res, 'Invalid email or password.', 401);
    }
    if (!user.isActive) {
      return ApiResponse.error(res, 'Account is deactivated.', 401);
    }
    user.lastLogin = new Date();
    user.lastLoginLocation = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || req.ip || null;
    user.failedLoginAttempts = 0;
    await user.save({ validateBeforeSave: false });
    await audit(req, { action: 'login', resource: 'User', resourceId: user._id.toString(), details: { email: user.email, role: user.role }, userId: user._id });
    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });
    const u = await User.findById(user._id).select('-password -refreshToken -passwordResetToken -passwordResetExpires');
    const accessMaxAge = 7 * 24 * 60 * 60;
    const refreshMaxAge = 30 * 24 * 60 * 60;
    res.cookie('accessToken', accessToken, authCookieOptions(accessMaxAge));
    res.cookie('refreshToken', refreshToken, authCookieOptions(refreshMaxAge));
    return ApiResponse.success(res, {
      user: u,
      expiresIn: process.env.JWT_EXPIRE || '7d',
    });
  } catch (err) {
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });
    }
    res.clearCookie('accessToken', { path: '/api' });
    res.clearCookie('refreshToken', { path: '/api' });
    return ApiResponse.success(res, null, 'Logged out.');
  } catch (err) {
    next(err);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!token) {
      return ApiResponse.error(res, 'Refresh token required.', 401);
    }
    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.id).select('+refreshToken');
    if (!user || user.refreshToken !== token) {
      return ApiResponse.error(res, 'Invalid or expired refresh token.', 401);
    }
    const accessToken = generateAccessToken(user._id, user.role);
    const newRefresh = generateRefreshToken(user._id);
    user.refreshToken = newRefresh;
    await user.save({ validateBeforeSave: false });
    const accessMaxAge = 7 * 24 * 60 * 60;
    const refreshMaxAge = 30 * 24 * 60 * 60;
    res.cookie('accessToken', accessToken, authCookieOptions(accessMaxAge));
    res.cookie('refreshToken', newRefresh, authCookieOptions(refreshMaxAge));
    return ApiResponse.success(res, { expiresIn: process.env.JWT_EXPIRE || '7d' });
  } catch (err) {
    return ApiResponse.error(res, 'Invalid or expired refresh token.', 401);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordResetToken +passwordResetExpires');
    if (!user) {
      return ApiResponse.success(res, { message: 'If email exists, a reset link will be sent.' });
    }
    const token = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = crypto.createHash('sha256').update(token).digest('hex');
    user.passwordResetExpires = Date.now() + 60 * 60 * 1000;
    await user.save({ validateBeforeSave: false });
    await sendPasswordResetEmail(user.email, token);
    return ApiResponse.success(res, { message: 'If email exists, a reset link will be sent.' });
  } catch (err) {
    next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    }).select('+passwordResetToken +passwordResetExpires');
    if (!user) {
      return ApiResponse.error(res, 'Invalid or expired reset token.', 400);
    }
    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
    return ApiResponse.success(res, null, 'Password reset successful.');
  } catch (err) {
    next(err);
  }
};

const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.params;
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    }).select('+passwordResetToken +passwordResetExpires');
    if (!user) {
      return ApiResponse.error(res, 'Invalid or expired verification token.', 400);
    }
    user.isEmailVerified = true;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    return ApiResponse.success(res, null, 'Email verified.');
  } catch (err) {
    next(err);
  }
};

const me = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('hospital', 'name code')
      .populate('department', 'name')
      .select('-password -refreshToken -passwordResetToken -passwordResetExpires');
    if (!user) {
      return ApiResponse.error(res, 'User not found.', 404);
    }
    return ApiResponse.success(res, user);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  register,
  login,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword,
  verifyEmail,
  me,
};
