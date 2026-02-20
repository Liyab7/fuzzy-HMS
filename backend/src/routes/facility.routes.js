const express = require('express');
const router = express.Router();
const facilityController = require('../controllers/facilityController');
const { protect } = require('../middleware/auth.middleware');
const { restrictTo } = require('../middleware/roleCheck.middleware');
const { validate } = require('../middleware/validate.middleware');
const { param, body } = require('express-validator');

router.use(protect);
const adminRoles = ['SUPER_ADMIN', 'HOSPITAL_ADMIN'];

// Wards
router.get('/wards', restrictTo(...adminRoles), facilityController.getWards);
router.post(
  '/wards',
  restrictTo(...adminRoles),
  [body('name').trim().notEmpty(), body('code').optional().trim(), body('hospitalId').optional().isMongoId(), body('departmentId').optional().isMongoId(), body('description').optional().trim()],
  validate,
  facilityController.createWard
);
router.put(
  '/wards/:id',
  [param('id').isMongoId()],
  validate,
  restrictTo(...adminRoles),
  facilityController.updateWard
);

// Rooms
router.get('/rooms', restrictTo(...adminRoles), facilityController.getRooms);
router.post(
  '/rooms',
  restrictTo(...adminRoles),
  [body('name').trim().notEmpty(), body('code').optional().trim(), body('hospitalId').optional().isMongoId(), body('wardId').optional().isMongoId(), body('departmentId').optional().isMongoId(), body('roomType').optional().isIn(['consultation', 'procedure', 'inpatient', 'other'])],
  validate,
  facilityController.createRoom
);
router.put(
  '/rooms/:id',
  [param('id').isMongoId()],
  validate,
  restrictTo(...adminRoles),
  facilityController.updateRoom
);

// Beds
router.get('/beds', restrictTo(...adminRoles), facilityController.getBeds);
router.post(
  '/beds',
  restrictTo(...adminRoles),
  [body('bedNumber').trim().notEmpty(), body('roomId').isMongoId(), body('wardId').optional().isMongoId(), body('hospitalId').optional().isMongoId()],
  validate,
  facilityController.createBed
);
router.put(
  '/beds/:id',
  [param('id').isMongoId()],
  validate,
  restrictTo(...adminRoles),
  facilityController.updateBed
);

// Service prices
router.get('/service-prices', restrictTo(...adminRoles, 'BILLING_OFFICER'), facilityController.getServicePrices);
router.post(
  '/service-prices',
  restrictTo(...adminRoles),
  [body('name').trim().notEmpty(), body('code').optional().trim(), body('hospitalId').optional().isMongoId(), body('departmentId').optional().isMongoId(), body('category').optional().isIn(['consultation', 'lab', 'imaging', 'pharmacy', 'admission', 'bed', 'procedure', 'other']), body('amount').isNumeric(), body('currency').optional().trim(), body('description').optional().trim()],
  validate,
  facilityController.createServicePrice
);
router.put(
  '/service-prices/:id',
  [param('id').isMongoId()],
  validate,
  restrictTo(...adminRoles),
  facilityController.updateServicePrice
);

module.exports = router;
