const express = require('express');
const router = express.Router();
const consultationController = require('../controllers/consultationController');
const { protect } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { body, param } = require('express-validator');

router.use(protect);

router.get(
  '/:id',
  [param('id').isMongoId()],
  validate,
  consultationController.getConsultationById
);

router.put(
  '/:id',
  [param('id').isMongoId()],
  validate,
  consultationController.updateConsultation
);

router.post(
  '/:id/notes',
  [param('id').isMongoId(), body('notes').notEmpty()],
  validate,
  consultationController.addNotes
);

module.exports = router;
