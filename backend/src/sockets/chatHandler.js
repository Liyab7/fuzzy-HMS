const Message = require('../models/Message');
const logger = require('../utils/logger');

const setupChatHandlers = (io) => {
  io.on('connection', (socket) => {
    const userId = socket.handshake.auth?.userId || socket.userId;
    if (userId) {
      socket.join(`user-${userId}`);
    }

    socket.on('send-message', async (data) => {
      const { recipientId, message } = data;
      if (!recipientId || !message) return;
      try {
        const msg = await Message.create({
          sender: userId,
          recipient: recipientId,
          content: message,
        });
        const populated = await Message.findById(msg._id)
          .populate('sender', 'firstName lastName')
          .populate('recipient', 'firstName lastName');
        io.to(`user-${recipientId}`).emit('new-message', {
          _id: populated._id,
          senderId: populated.sender._id,
          senderName: `${populated.sender.firstName} ${populated.sender.lastName}`,
          message: populated.content,
          createdAt: populated.createdAt,
        });
      } catch (err) {
        logger.error('Chat send error');
      }
    });

    socket.on('message-read', async (data) => {
      const { messageId } = data;
      if (!messageId) return;
      try {
        await Message.findByIdAndUpdate(messageId, { read: true, readAt: new Date() });
        const msg = await Message.findById(messageId).populate('sender', '_id');
        if (msg?.sender?._id) {
          io.to(`user-${msg.sender._id}`).emit('message-read', { messageId });
        }
      } catch (err) {
        logger.error('Message read error');
      }
    });
  });
};

module.exports = { setupChatHandlers };
