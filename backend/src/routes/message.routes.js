const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { protect } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { body, param } = require('express-validator');

router.use(protect);

router.get('/', messageController.getMessages);
router.get('/conversation/:userId', [param('userId').isMongoId()], validate, messageController.getConversation);
router.post('/', [body('recipientId').isMongoId(), body('content').notEmpty()], validate, messageController.sendMessage);
router.put('/:id/read', [param('id').isMongoId()], validate, messageController.markAsRead);

module.exports = router;
