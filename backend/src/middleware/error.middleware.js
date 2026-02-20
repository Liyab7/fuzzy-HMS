const logger = require('../utils/logger');
const { ApiResponse, AppError } = require('../utils/apiResponse');

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
  } else if (err.code === 11000) {
    statusCode = 409;
    message = 'Duplicate field value';
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }

  if (statusCode >= 500) {
    logger.error('Server error');
  } else {
    logger.warn(`${statusCode} - ${message} - ${req.originalUrl}`);
  }

  return ApiResponse.error(res, message, statusCode, err.errors || null);
};

const notFound = (req, res) => {
  return ApiResponse.error(res, `Not found - ${req.originalUrl}`, 404);
};

module.exports = { errorHandler, notFound, AppError };
