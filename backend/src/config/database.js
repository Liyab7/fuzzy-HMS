const path = require('path');
const mongoose = require('mongoose');
const logger = require('../utils/logger');

const isDev = process.env.NODE_ENV !== 'production';
const useInMemory = process.env.USE_IN_MEMORY_MONGODB === '1' || process.env.USE_IN_MEMORY_MONGODB === 'true';

async function connectWithMemoryServer() {
  const { MongoMemoryServer } = require('mongodb-memory-server');
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  process.env.MONGODB_URI = uri;
  const conn = await mongoose.connect(uri);
  logger.info('MongoDB Connected (in-memory) for development');
  try {
    const seedPath = path.join(__dirname, '..', '..', 'scripts', 'seed.js');
    const { runSeed } = require(seedPath);
    await runSeed();
    logger.info('Seed completed; you can log in with care-coordinator@premiercare.com / TestPass123');
  } catch (e) {
    logger.warn('Seed skipped or failed:', e.message || String(e));
    if (e.stack) logger.warn(e.stack);
  }
  return conn;
}

const defaultUri = 'mongodb://localhost:27017/premier-care';
const connectDB = async () => {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || defaultUri;
  const usingExplicitUri = !!(process.env.MONGO_URI || process.env.MONGODB_URI);

  if (isDev && useInMemory) {
    return connectWithMemoryServer();
  }

  try {
    const conn = await mongoose.connect(uri);
    logger.info(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    const msg = (error && (error.message || error.reason?.message)) || String(error);
    const isSrvFailure = uri.startsWith('mongodb+srv://') && (msg.includes('querySrv') || msg.includes('ECONNREFUSED'));

    if (isSrvFailure && usingExplicitUri) {
      try {
        let directUri = uri
          .replace('mongodb+srv://', 'mongodb://')
          .replace(/(@[^/]+)\/([^?]+)(\?.*)?/, '$1:27017/$2$3');
        if (!directUri.includes('tls=')) {
          directUri += directUri.includes('?') ? '&tls=true' : '?tls=true';
        }
        const conn = await mongoose.connect(directUri);
        logger.info(`MongoDB Connected (direct): ${conn.connection.host}`);
        return conn;
      } catch (directErr) {
        logger.warn('Direct connection attempt failed:', directErr.message || directErr);
      }
    }

    if (isDev) {
      logger.warn(`MongoDB connection failed (${msg}), falling back to in-memory DB for development`);
      return connectWithMemoryServer();
    }
    logger.error(`MongoDB connection error: ${msg}`);
    process.exit(1);
  }
};

mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB disconnected');
});

mongoose.connection.on('error', () => {
  logger.error('MongoDB error');
});

module.exports = connectDB;
