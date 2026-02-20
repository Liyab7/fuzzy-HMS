const express = require('express');
const router = express.Router();
const laboratoryController = require('../controllers/laboratoryController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { body, param } = require('express-validator');

router.use(protect);

// Tests catalog
router.get('/tests', laboratoryController.getTests);
router.post('/tests', restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'LAB_TECHNICIAN'), [body('name').notEmpty(), body('hospital').optional().isMongoId()], validate, laboratoryController.createTest);
router.put('/tests/:id', [param('id').isMongoId()], validate, restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'LAB_TECHNICIAN'), laboratoryController.updateTest);
router.delete('/tests/:id', [param('id').isMongoId()], validate, restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'LAB_TECHNICIAN'), laboratoryController.deleteTest);

// Test requests
router.get('/requests', laboratoryController.getRequests);
router.get('/requests/:id', [param('id').isMongoId()], validate, laboratoryController.getRequestById);
router.post('/requests', [body('patientId').isMongoId(), body('tests').isArray()], validate, restrictTo('DOCTOR'), laboratoryController.createRequest);
router.put('/requests/:id/status', [param('id').isMongoId(), body('status').notEmpty()], validate, laboratoryController.updateRequestStatus);
router.post('/requests/:id/collect-sample', [param('id').isMongoId()], validate, restrictTo('LAB_TECHNICIAN'), laboratoryController.collectSample);

// Results
router.post('/results', [body('requestId').isMongoId(), body('results').optional().isArray()], validate, restrictTo('LAB_TECHNICIAN'), laboratoryController.createResult);
router.put('/results/:id', [param('id').isMongoId()], validate, laboratoryController.updateResult);
router.get('/results/:requestId', [param('requestId').isMongoId()], validate, laboratoryController.getResultsByRequest);
router.post('/results/:id/approve', [param('id').isMongoId()], validate, restrictTo('DOCTOR', 'LAB_TECHNICIAN'), laboratoryController.approveResult);
router.get('/results/:id/pdf', [param('id').isMongoId()], validate, laboratoryController.getResultPdf);

// Inventory
router.get('/inventory', laboratoryController.getInventory);
router.post('/inventory', [body('name').notEmpty(), body('hospital').optional().isMongoId()], validate, restrictTo('LAB_TECHNICIAN', 'HOSPITAL_ADMIN'), laboratoryController.createInventoryItem);
router.put('/inventory/:id', [param('id').isMongoId()], validate, laboratoryController.updateInventory);

module.exports = router;
