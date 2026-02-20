const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { protect } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { param } = require('express-validator');

router.use(protect);

router.get('/', notificationController.getNotifications);
router.put('/:id/read', [param('id').isMongoId()], validate, notificationController.markAsRead);
router.put('/read-all', notificationController.markAllAsRead);
router.post('/preferences', notificationController.updatePreferences);

module.exports = router;
