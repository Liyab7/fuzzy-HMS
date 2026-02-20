const express = require('express');
const router = express.Router();
const financialController = require('../controllers/financialController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');

router.use(protect);
router.use(restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'));

router.get('/summary', financialController.getFinancialSummary);
router.get('/revenue-by-type', financialController.getRevenueByType);
router.get('/contributions', financialController.getRecentContributions);
router.get('/transactions', financialController.getTransactionReport);

module.exports = router;
