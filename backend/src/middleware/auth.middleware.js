const User = require('../models/User');
const { ApiResponse } = require('../utils/apiResponse');
const { verifyAccessToken } = require('../utils/generateToken');
const logger = require('../utils/logger');

const protect = async (req, res, next) => {
  try {
    let token = req.cookies?.accessToken;
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return ApiResponse.error(res, 'Not authorized. No token.', 401);
    }
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.id).select('+refreshToken');
    if (!user) {
      return ApiResponse.error(res, 'User no longer exists.', 401);
    }
    if (!user.isActive) {
      return ApiResponse.error(res, 'User account is deactivated.', 401);
    }
    req.user = user;
    next();
  } catch (err) {
    logger.error('Auth verification failed');
    return ApiResponse.error(res, 'Not authorized. Invalid or expired token.', 401);
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    let token = req.cookies?.accessToken;
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return next();
    }
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.id);
    if (user && user.isActive) {
      req.user = user;
    }
    next();
  } catch (err) {
    next();
  }
};

module.exports = { protect, optionalAuth };
