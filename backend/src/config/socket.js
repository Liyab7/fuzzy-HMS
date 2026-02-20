/**
 * Socket.io is attached to the HTTP server in server.js.
 * This file can export socket configuration constants.
 */
module.exports = {
  corsOrigin: process.env.SOCKET_CORS_ORIGIN || 'http://localhost:3000',
  pingTimeout: 60000,
  pingInterval: 25000,
};
