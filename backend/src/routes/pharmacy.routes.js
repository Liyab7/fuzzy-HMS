const express = require('express');
const router = express.Router();
const pharmacyController = require('../controllers/pharmacyController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { body, param } = require('express-validator');

router.use(protect);

router.get('/medications', pharmacyController.getMedications);
router.get('/medications/low-stock', pharmacyController.getLowStock);
router.post('/medications', [body('name').notEmpty(), body('hospital').optional().isMongoId()], validate, restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'PHARMACIST'), pharmacyController.createMedication);
router.put('/medications/:id', [param('id').isMongoId()], validate, pharmacyController.updateMedication);
router.delete('/medications/:id', [param('id').isMongoId()], validate, restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'PHARMACIST'), pharmacyController.deleteMedication);

router.post('/dispense', [body('patientId').isMongoId(), body('items').isArray()], validate, restrictTo('PHARMACIST'), pharmacyController.dispense);
router.get('/dispensing-history', pharmacyController.getDispensingHistory);

router.get('/suppliers', pharmacyController.getSuppliers);
router.post('/suppliers', [body('name').notEmpty(), body('hospital').optional().isMongoId()], validate, restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'PHARMACIST'), pharmacyController.createSupplier);
router.put('/suppliers/:id', [param('id').isMongoId()], validate, pharmacyController.updateSupplier);
router.delete('/suppliers/:id', [param('id').isMongoId()], validate, restrictTo('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'PHARMACIST'), pharmacyController.deleteSupplier);

router.get('/orders', pharmacyController.getOrders);
router.post('/orders', [body('supplier').isMongoId(), body('items').isArray()], validate, restrictTo('PHARMACIST', 'HOSPITAL_ADMIN'), pharmacyController.createOrder);
router.put('/orders/:id/status', [param('id').isMongoId(), body('status').notEmpty()], validate, pharmacyController.updateOrderStatus);

module.exports = router;
