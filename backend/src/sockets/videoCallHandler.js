const VideoCall = require('../models/VideoCall');
const logger = require('../utils/logger');

const callRooms = new Map();

const setupVideoCallHandlers = (io) => {
  io.on('connection', (socket) => {
    socket.on('join-call', async (data) => {
      const { callId, userId, userRole } = data;
      if (!callId || !userId) return;
      const room = `call-${callId}`;
      await socket.join(room);
      if (!callRooms.has(room)) {
        callRooms.set(room, new Set());
      }
      callRooms.get(room).add({ userId, socketId: socket.id });
      const videoCall = await VideoCall.findById(callId);
      if (videoCall && videoCall.status === 'initiated') {
        videoCall.status = 'ongoing';
        videoCall.startedAt = videoCall.startedAt || new Date();
        await videoCall.save({ validateBeforeSave: false });
      }
      socket.to(room).emit('user-joined', { userId, userRole, socketId: socket.id });
      logger.info(`User ${userId} joined call ${callId}`);
    });

    socket.on('offer', (data) => {
      const { callId, offer } = data;
      if (!callId) return;
      socket.to(`call-${callId}`).emit('offer', { userId: socket.userId, offer });
    });

    socket.on('answer', (data) => {
      const { callId, answer } = data;
      if (!callId) return;
      socket.to(`call-${callId}`).emit('answer', { userId: socket.userId, answer });
    });

    socket.on('ice-candidate', (data) => {
      const { callId, candidate } = data;
      if (!callId) return;
      socket.to(`call-${callId}`).emit('ice-candidate', { userId: socket.userId, candidate });
    });

    socket.on('leave-call', async (data) => {
      const { callId, userId } = data;
      const room = `call-${callId}`;
      socket.to(room).emit('user-left', { userId });
      socket.leave(room);
      if (callRooms.has(room)) {
        callRooms.get(room).forEach((p) => {
          if (p.userId === userId) callRooms.get(room).delete(p);
        });
        if (callRooms.get(room).size === 0) {
          callRooms.delete(room);
          const videoCall = await VideoCall.findById(callId);
          if (videoCall && videoCall.status === 'ongoing') {
            videoCall.status = 'ended';
            videoCall.endedAt = new Date();
            if (videoCall.startedAt) {
              videoCall.duration = Math.floor((videoCall.endedAt - videoCall.startedAt) / 1000);
            }
            await videoCall.save({ validateBeforeSave: false });
          }
          io.to(room).emit('call-ended', { callId });
        }
      }
      logger.info(`User ${userId} left call ${callId}`);
    });

    socket.on('disconnect', () => {
      callRooms.forEach((participants, room) => {
        participants.forEach((p) => {
          if (p.socketId === socket.id) {
            socket.to(room).emit('user-left', { userId: p.userId });
            participants.delete(p);
          }
        });
      });
    });
  });
};

module.exports = { setupVideoCallHandlers };
