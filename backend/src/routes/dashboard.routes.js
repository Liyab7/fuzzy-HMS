const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
router.get('/stats', dashboardController.getDashboardStats);
router.get('/department-stats', dashboardController.getDepartmentStats);

module.exports = router;
