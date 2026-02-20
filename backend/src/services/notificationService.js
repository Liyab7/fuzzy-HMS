const Notification = require('../models/Notification');
const logger = require('../utils/logger');

let io = null;

const setSocketIo = (socketServer) => {
  io = socketServer;
};

const createNotification = async (userId, title, body, type = null, data = null) => {
  try {
    const notification = await Notification.create({
      user: userId,
      title,
      body,
      type,
      data,
    });
    if (io) {
      io.to(`user-${userId}`).emit('notification', {
        _id: notification._id,
        title: notification.title,
        body: notification.body,
        type: notification.type,
        data: notification.data,
        createdAt: notification.createdAt,
      });
    }
    return notification;
  } catch (err) {
    logger.error('Create notification error');
    throw err;
  }
};

module.exports = { createNotification, setSocketIo };
