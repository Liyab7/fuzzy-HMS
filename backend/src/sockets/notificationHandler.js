const logger = require('../utils/logger');

const setupNotificationHandlers = (io) => {
  io.on('connection', (socket) => {
    const userId = socket.handshake.auth?.userId || socket.userId;
    if (userId) {
      socket.join(`user-${userId}`);
      logger.info(`User ${userId} connected for notifications`);
    }
  });
};

module.exports = { setupNotificationHandlers };
