const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { body, param } = require('express-validator');

router.use(protect);

router.get('/', scheduleController.getSchedules);
router.get('/staff/:staffId', [param('staffId').isMongoId()], validate, scheduleController.getStaffSchedules);
router.get('/available-slots', scheduleController.getAvailableSlots);

router.post(
  '/',
  [body('staff').isMongoId(), body('date').isISO8601(), body('startTime').notEmpty(), body('endTime').notEmpty(), body('hospital').optional().isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'),
  scheduleController.createSchedule
);

router.post('/bulk-update', [body('schedules').isArray()], validate, restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'), scheduleController.bulkUpdate);

router.put('/:id', [param('id').isMongoId()], validate, scheduleController.updateSchedule);
router.delete('/:id', [param('id').isMongoId()], validate, restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN'), scheduleController.deleteSchedule);

module.exports = router;
