const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { body, param } = require('express-validator');

router.use(protect);

router.get('/', taskController.getTasks);
router.get('/my-tasks', taskController.getMyTasks);
router.get('/:id', [param('id').isMongoId()], validate, taskController.getTaskById);

router.post(
  '/',
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'CARE_COORDINATOR'),
  [body('title').trim().notEmpty(), body('assignedTo').isMongoId()],
  validate,
  taskController.createTask
);

router.put(
  '/:id',
  [param('id').isMongoId()],
  validate,
  taskController.updateTask
);

router.delete(
  '/:id',
  [param('id').isMongoId()],
  validate,
  restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'CARE_COORDINATOR'),
  taskController.deleteTask
);

module.exports = router;
