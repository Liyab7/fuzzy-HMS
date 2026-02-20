const Medication = require('../models/Medication');
const Supplier = require('../models/Supplier');
const PharmacyOrder = require('../models/PharmacyOrder');
const PurchaseOrder = require('../models/PurchaseOrder');
const { ApiResponse } = require('../utils/apiResponse');

// Medications
const getMedications = async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.user.hospital) filter.hospital = req.user.hospital;
    if (req.query.hospital) filter.hospital = req.query.hospital;
    const medications = await Medication.find(filter).populate('supplier', 'name').populate('hospital', 'name').sort('name');
    return ApiResponse.success(res, medications);
  } catch (err) {
    next(err);
  }
};

const createMedication = async (req, res, next) => {
  try {
    const medication = await Medication.create({
      ...req.body,
      hospital: req.body.hospital || req.user.hospital,
    });
    return ApiResponse.success(res, medication, 'Medication created.', 201);
  } catch (err) {
    next(err);
  }
};

const updateMedication = async (req, res, next) => {
  try {
    const medication = await Medication.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!medication) return ApiResponse.error(res, 'Medication not found.', 404);
    return ApiResponse.success(res, medication, 'Medication updated.');
  } catch (err) {
    next(err);
  }
};

const deleteMedication = async (req, res, next) => {
  try {
    const medication = await Medication.findById(req.params.id);
    if (!medication) return ApiResponse.error(res, 'Medication not found.', 404);
    medication.isActive = false;
    await medication.save({ validateBeforeSave: false });
    return ApiResponse.success(res, null, 'Medication deactivated.');
  } catch (err) {
    next(err);
  }
};

const getLowStock = async (req, res, next) => {
  try {
    const medications = await Medication.find({
      hospital: req.user.hospital || req.query.hospital,
      isActive: true,
      $expr: { $lte: ['$quantityInStock', '$reorderLevel'] },
    }).populate('supplier', 'name phone');
    return ApiResponse.success(res, medications);
  } catch (err) {
    next(err);
  }
};

// Dispensing
const dispense = async (req, res, next) => {
  try {
    const { prescriptionId, patientId, items } = req.body;
    const order = await PharmacyOrder.create({
      prescription: prescriptionId,
      patient: patientId,
      items: items || [],
      hospital: req.user.hospital,
      status: 'dispensing',
    });
    for (const item of order.items) {
      await Medication.findByIdAndUpdate(item.medication, {
        $inc: { quantityInStock: -item.quantity },
      });
    }
    order.status = 'dispensed';
    order.dispensedBy = req.user._id;
    order.dispensedAt = new Date();
    await order.save();
    const populated = await PharmacyOrder.findById(order._id)
      .populate('patient', 'firstName lastName')
      .populate('items.medication', 'name strength');
    return ApiResponse.success(res, populated, 'Order dispensed.', 201);
  } catch (err) {
    next(err);
  }
};

const getDispensingHistory = async (req, res, next) => {
  try {
    const filter = { hospital: req.user.hospital };
    if (req.query.patientId) filter.patient = req.query.patientId;
    if (req.query.medicationId) filter['items.medication'] = req.query.medicationId;
    const orders = await PharmacyOrder.find(filter)
      .populate('patient', 'firstName lastName')
      .populate('dispensedBy', 'firstName lastName')
      .populate('items.medication', 'name')
      .sort('-dispensedAt');
    return ApiResponse.success(res, orders);
  } catch (err) {
    next(err);
  }
};

// Suppliers
const getSuppliers = async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.user.hospital) filter.hospital = req.user.hospital;
    const suppliers = await Supplier.find(filter).sort('name');
    return ApiResponse.success(res, suppliers);
  } catch (err) {
    next(err);
  }
};

const createSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.create({
      ...req.body,
      hospital: req.body.hospital || req.user.hospital,
    });
    return ApiResponse.success(res, supplier, 'Supplier created.', 201);
  } catch (err) {
    next(err);
  }
};

const updateSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!supplier) return ApiResponse.error(res, 'Supplier not found.', 404);
    return ApiResponse.success(res, supplier, 'Supplier updated.');
  } catch (err) {
    next(err);
  }
};

const deleteSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) return ApiResponse.error(res, 'Supplier not found.', 404);
    supplier.isActive = false;
    await supplier.save({ validateBeforeSave: false });
    return ApiResponse.success(res, null, 'Supplier deactivated.');
  } catch (err) {
    next(err);
  }
};

// Purchase orders
const getOrders = async (req, res, next) => {
  try {
    const filter = { hospital: req.user.hospital };
    const orders = await PurchaseOrder.find(filter).populate('supplier', 'name').populate('items.medication', 'name').sort('-createdAt');
    return ApiResponse.success(res, orders);
  } catch (err) {
    next(err);
  }
};

const createOrder = async (req, res, next) => {
  try {
    const order = await PurchaseOrder.create({
      ...req.body,
      hospital: req.user.hospital,
      orderedBy: req.user._id,
    });
    const populated = await PurchaseOrder.findById(order._id).populate('supplier', 'name').populate('items.medication', 'name');
    return ApiResponse.success(res, populated, 'Order created.', 201);
  } catch (err) {
    next(err);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await PurchaseOrder.findByIdAndUpdate(req.params.id, { status, ...(status === 'received' && { receivedAt: new Date() }) }, { new: true })
      .populate('supplier', 'name')
      .populate('items.medication', 'name');
    if (!order) return ApiResponse.error(res, 'Order not found.', 404);
    return ApiResponse.success(res, order, 'Order status updated.');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMedications,
  createMedication,
  updateMedication,
  deleteMedication,
  getLowStock,
  dispense,
  getDispensingHistory,
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  getOrders,
  createOrder,
  updateOrderStatus,
};
