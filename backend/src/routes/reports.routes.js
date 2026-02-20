const express = require('express');
const router = express.Router();
const reportsController = require('../controllers/reportsController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { query } = require('express-validator');

router.use(protect);

const reportRoles = ['SUPER_ADMIN', 'HOSPITAL_ADMIN', 'ACCOUNTS_FINANCE', 'BILLING_OFFICER', 'RECORDS_OFFICER'];

router.get(
  '/operational/daily-patient-count',
  restrictTo(...reportRoles),
  reportsController.getDailyPatientCount
);

router.get(
  '/operational/waiting-time',
  restrictTo(...reportRoles),
  reportsController.getWaitingTimeReport
);

router.get(
  '/operational/doctor-productivity',
  restrictTo(...reportRoles),
  reportsController.getDoctorProductivity
);

router.get(
  '/operational/lab-turnaround',
  restrictTo(...reportRoles),
  reportsController.getLabTurnaroundTime
);

router.get(
  '/financial/daily-revenue',
  restrictTo(...reportRoles),
  reportsController.getDailyRevenue
);

router.get(
  '/financial/monthly-revenue',
  restrictTo(...reportRoles),
  reportsController.getMonthlyRevenue
);

router.get(
  '/financial/outstanding',
  restrictTo(...reportRoles),
  reportsController.getOutstandingPayments
);

router.get(
  '/clinical/admission-trends',
  restrictTo(...reportRoles),
  reportsController.getAdmissionTrends
);

router.get(
  '/clinical/disease-prevalence',
  restrictTo(...reportRoles),
  reportsController.getDiseasePrevalence
);

router.get(
  '/export',
  [query('reportType').isIn(['dailyPatientCount', 'waitingTime', 'doctorProductivity', 'dailyRevenue', 'outstanding', 'admissionTrends'])],
  validate,
  restrictTo(...reportRoles),
  reportsController.exportReport
);

module.exports = router;
