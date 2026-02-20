require('dotenv').config();
const http = require('http');
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { Server } = require('socket.io');
const connectDB = require('./config/database');
const { generalLimiter, authLimiter } = require('./middleware/rateLimiter.middleware');
const { errorHandler, notFound } = require('./middleware/error.middleware');
const socketConfig = require('./config/socket');
const { setSocketIo } = require('./services/notificationService');
const logger = require('./utils/logger');
const paymentController = require('./controllers/paymentController');

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const hospitalRoutes = require('./routes/hospital.routes');
const patientRoutes = require('./routes/patient.routes');
const doctorRoutes = require('./routes/doctor.routes');
const departmentRoutes = require('./routes/department.routes');
const appointmentRoutes = require('./routes/appointment.routes');
const consultationRoutes = require('./routes/consultation.routes');
const prescriptionRoutes = require('./routes/prescription.routes');
const laboratoryRoutes = require('./routes/laboratory.routes');
const pharmacyRoutes = require('./routes/pharmacy.routes');
const scheduleRoutes = require('./routes/schedule.routes');
const paymentRoutes = require('./routes/payment.routes');
const videoCallRoutes = require('./routes/videoCall.routes');
const healthConnectRoutes = require('./routes/healthConnect.routes');
const wellnessRoutes = require('./routes/wellness.routes');
const messageRoutes = require('./routes/message.routes');
const notificationRoutes = require('./routes/notification.routes');
const taskRoutes = require('./routes/task.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const auditRoutes = require('./routes/audit.routes');
const financialRoutes = require('./routes/financial.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const flowBoardRoutes = require('./routes/flowBoard.routes');
const billingRoutes = require('./routes/billing.routes');
const inpatientRoutes = require('./routes/inpatient.routes');
const reportsRoutes = require('./routes/reports.routes');
const facilityRoutes = require('./routes/facility.routes');

const { setupVideoCallHandlers } = require('./sockets/videoCallHandler');
const { setupChatHandlers } = require('./sockets/chatHandler');
const { setupNotificationHandlers } = require('./sockets/notificationHandler');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: socketConfig.corsOrigin.split(',').map((o) => o.trim()) || ['http://localhost:3000'],
    methods: ['GET', 'POST'],
  },
  pingTimeout: socketConfig.pingTimeout,
  pingInterval: socketConfig.pingInterval,
});

app.use(helmet());
const frontendOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);
app.use(
  cors({
    origin: frontendOrigins.length > 0 ? frontendOrigins : true,
    credentials: true,
  })
);
app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg.trim()) } }));

app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), paymentController.handleWebhook);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

app.use('/api/auth', authLimiter, authRoutes);
app.use(generalLimiter);

app.use('/api/users', userRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/consultations', consultationRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/lab', laboratoryRoutes);
app.use('/api/pharmacy', pharmacyRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/video-calls', videoCallRoutes);
app.use('/api/health-connect', healthConnectRoutes);
app.use('/api/wellness', wellnessRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/audit-logs', auditRoutes);
app.use('/api/financial', financialRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/flow-board', flowBoardRoutes);
app.use('/api/invoices', billingRoutes);
app.use('/api/admissions', inpatientRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/facility', facilityRoutes);

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Premier Care API is running' });
});

app.use(notFound);
app.use(errorHandler);

io.use((socket, next) => {
  const userId = socket.handshake.auth?.userId || socket.handshake.query?.userId;
  if (userId) socket.userId = userId;
  next();
});

const videoCallNamespace = io.of('/video-call');
const chatNamespace = io.of('/chat');
const notificationNamespace = io.of('/notification');

setupVideoCallHandlers(videoCallNamespace);
setupChatHandlers(chatNamespace);
setupNotificationHandlers(notificationNamespace);
setSocketIo(notificationNamespace);

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  server.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
  }).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      logger.error(`Port ${PORT} is already in use. Stop the other process or set PORT to a different value (e.g. PORT=5001).`);
    } else {
      logger.error('Server listen error', err.message || err);
    }
    process.exit(1);
  });
}

start().catch((err) => {
  logger.error('Failed to start server', err.message || err);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Rejection');
  process.exit(1);
});
