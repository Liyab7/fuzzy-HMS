const LabTest = require('../models/LabTest');
const LabRequest = require('../models/LabRequest');
const LabResult = require('../models/LabResult');
const { ApiResponse } = require('../utils/apiResponse');
const pdfGeneratorService = require('../services/pdfGeneratorService');

// Tests catalog
const getTests = async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.user.hospital) filter.hospital = req.user.hospital;
    if (req.query.hospital) filter.hospital = req.query.hospital;
    const tests = await LabTest.find(filter).populate('hospital', 'name').sort('name');
    return ApiResponse.success(res, tests);
  } catch (err) {
    next(err);
  }
};

const createTest = async (req, res, next) => {
  try {
    const test = await LabTest.create({
      ...req.body,
      hospital: req.body.hospital || req.user.hospital,
    });
    return ApiResponse.success(res, test, 'Test created.', 201);
  } catch (err) {
    next(err);
  }
};

const updateTest = async (req, res, next) => {
  try {
    const test = await LabTest.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!test) return ApiResponse.error(res, 'Test not found.', 404);
    return ApiResponse.success(res, test, 'Test updated.');
  } catch (err) {
    next(err);
  }
};

const deleteTest = async (req, res, next) => {
  try {
    const test = await LabTest.findById(req.params.id);
    if (!test) return ApiResponse.error(res, 'Test not found.', 404);
    test.isActive = false;
    await test.save({ validateBeforeSave: false });
    return ApiResponse.success(res, null, 'Test deactivated.');
  } catch (err) {
    next(err);
  }
};

// Test requests
const getRequests = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'LAB_TECHNICIAN' && req.user.hospital) filter.hospital = req.user.hospital;
    if (req.user.role === 'DOCTOR') filter.requestedBy = req.user._id;
    if (req.user.role === 'PATIENT') filter.patient = req.user._id;
    if (req.query.status) filter.status = req.query.status;
    const requests = await LabRequest.find(filter)
      .populate('patient', 'firstName lastName email')
      .populate('requestedBy', 'firstName lastName')
      .populate('tests', 'name code')
      .populate('hospital', 'name')
      .sort('-createdAt');
    return ApiResponse.success(res, requests);
  } catch (err) {
    next(err);
  }
};

const getRequestById = async (req, res, next) => {
  try {
    const request = await LabRequest.findById(req.params.id)
      .populate('patient', 'firstName lastName email')
      .populate('requestedBy', 'firstName lastName')
      .populate('tests', 'name code price')
      .populate('hospital', 'name');
    if (!request) return ApiResponse.error(res, 'Request not found.', 404);
    return ApiResponse.success(res, request);
  } catch (err) {
    next(err);
  }
};

const createRequest = async (req, res, next) => {
  try {
    const { patientId, consultationId, hospitalId, tests, priority, clinicalNotes } = req.body;
    const request = await LabRequest.create({
      patient: patientId,
      requestedBy: req.user._id,
      consultation: consultationId,
      hospital: hospitalId || req.user.hospital,
      tests,
      priority: priority || 'routine',
      clinicalNotes,
    });
    const populated = await LabRequest.findById(request._id)
      .populate('patient', 'firstName lastName')
      .populate('requestedBy', 'firstName lastName')
      .populate('tests', 'name code');
    return ApiResponse.success(res, populated, 'Lab request created.', 201);
  } catch (err) {
    next(err);
  }
};

const updateRequestStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const request = await LabRequest.findByIdAndUpdate(req.params.id, { status }, { new: true })
      .populate('patient', 'firstName lastName')
      .populate('tests', 'name');
    if (!request) return ApiResponse.error(res, 'Request not found.', 404);
    return ApiResponse.success(res, request, 'Status updated.');
  } catch (err) {
    next(err);
  }
};

const collectSample = async (req, res, next) => {
  try {
    const request = await LabRequest.findByIdAndUpdate(
      req.params.id,
      {
        status: 'sample-collected',
        sampleCollectedAt: new Date(),
        sampleCollectedBy: req.user._id,
      },
      { new: true }
    ).populate('patient', 'firstName lastName').populate('tests', 'name');
    if (!request) return ApiResponse.error(res, 'Request not found.', 404);
    return ApiResponse.success(res, request, 'Sample collected.');
  } catch (err) {
    next(err);
  }
};

// Results
const createResult = async (req, res, next) => {
  try {
    const { requestId, results, notes } = req.body;
    const result = await LabResult.create({
      request: requestId,
      results: results || [],
      notes,
      performedBy: req.user._id,
    });
    await LabRequest.findByIdAndUpdate(requestId, { status: 'completed' });
    const populated = await LabResult.findById(result._id).populate('request').populate('performedBy', 'firstName lastName');
    return ApiResponse.success(res, populated, 'Result created.', 201);
  } catch (err) {
    next(err);
  }
};

const updateResult = async (req, res, next) => {
  try {
    const result = await LabResult.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('request')
      .populate('performedBy', 'firstName lastName');
    if (!result) return ApiResponse.error(res, 'Result not found.', 404);
    return ApiResponse.success(res, result, 'Result updated.');
  } catch (err) {
    next(err);
  }
};

const getResultsByRequest = async (req, res, next) => {
  try {
    const results = await LabResult.find({ request: req.params.requestId })
      .populate('performedBy', 'firstName lastName')
      .populate('approvedBy', 'firstName lastName');
    return ApiResponse.success(res, results);
  } catch (err) {
    next(err);
  }
};

const approveResult = async (req, res, next) => {
  try {
    const result = await LabResult.findByIdAndUpdate(
      req.params.id,
      { status: 'approved', approvedBy: req.user._id, approvedAt: new Date() },
      { new: true }
    ).populate('request').populate('performedBy', 'firstName lastName').populate('approvedBy', 'firstName lastName');
    if (!result) return ApiResponse.error(res, 'Result not found.', 404);
    return ApiResponse.success(res, result, 'Result approved.');
  } catch (err) {
    next(err);
  }
};

const getResultPdf = async (req, res, next) => {
  try {
    const result = await LabResult.findById(req.params.id)
      .populate({ path: 'request', populate: { path: 'patient', select: 'firstName lastName' } })
      .populate('performedBy', 'firstName lastName')
      .populate('approvedBy', 'firstName lastName');
    if (!result) return ApiResponse.error(res, 'Result not found.', 404);
    const pdfResult = await pdfGeneratorService.generateLabResultPDF(result);
    if (pdfResult.success && pdfResult.buffer) {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${pdfResult.filename || 'lab-result.pdf'}"`);
      return res.send(pdfResult.buffer);
    }
    return ApiResponse.success(res, { success: pdfResult.success, message: pdfResult.success ? 'PDF generated' : 'PDF generation failed' });
  } catch (err) {
    next(err);
  }
};

// Lab inventory
const LabInventory = require('../models/LabInventory');

const getInventory = async (req, res, next) => {
  try {
    const filter = { hospital: req.user.hospital || req.query.hospital };
    const inventory = await LabInventory.find(filter).populate('hospital', 'name').sort('name');
    return ApiResponse.success(res, inventory);
  } catch (err) {
    next(err);
  }
};

const createInventoryItem = async (req, res, next) => {
  try {
    const item = await LabInventory.create({
      ...req.body,
      hospital: req.body.hospital || req.user.hospital,
    });
    return ApiResponse.success(res, item, 'Inventory item created.', 201);
  } catch (err) {
    next(err);
  }
};

const updateInventory = async (req, res, next) => {
  try {
    const item = await LabInventory.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return ApiResponse.error(res, 'Item not found.', 404);
    return ApiResponse.success(res, item, 'Inventory updated.');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getTests,
  createTest,
  updateTest,
  deleteTest,
  getRequests,
  getRequestById,
  createRequest,
  updateRequestStatus,
  collectSample,
  createResult,
  updateResult,
  getResultsByRequest,
  approveResult,
  getResultPdf,
  getInventory,
  createInventoryItem,
  updateInventory,
};
