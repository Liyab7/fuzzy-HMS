const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');

router.use(protect);
router.use(restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'));

router.get('/overview', analyticsController.getOverviewStats);
router.get('/appointments-over-time', analyticsController.getAppointmentsOverTime);
router.get('/revenue-over-time', analyticsController.getRevenueOverTime);
router.get('/staff-by-role', analyticsController.getStaffByRole);
router.get('/appointments-by-status', analyticsController.getAppointmentsByStatus);

module.exports = router;
