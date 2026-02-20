const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Patient = require('../models/Patient');
const ServicePrice = require('../models/ServicePrice');
const { ApiResponse } = require('../utils/apiResponse');
const { audit } = require('../utils/auditLogger');

/** Generate next invoice number per facility */
const generateInvoiceNumber = async (hospitalId) => {
  const year = new Date().getFullYear();
  const prefix = `INV-${year}-`;
  const last = await Invoice.findOne({ hospital: hospitalId, invoiceNumber: new RegExp(`^${prefix}`) })
    .sort({ invoiceNumber: -1 })
    .select('invoiceNumber')
    .lean();
  const nextNum = last && last.invoiceNumber ? parseInt(last.invoiceNumber.replace(prefix, ''), 10) + 1 : 1;
  return `${prefix}${String(nextNum).padStart(6, '0')}`;
};

/** List invoices with filters */
const getInvoices = async (req, res, next) => {
  try {
    const { patientId, visitId, status, hospitalId, startDate, endDate, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (req.user.role === 'HOSPITAL_ADMIN' && req.user.hospital) filter.hospital = req.user.hospital;
    if (hospitalId) filter.hospital = hospitalId;
    if (patientId) filter.patient = patientId;
    if (visitId) filter.visit = visitId;
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [invoices, total] = await Promise.all([
      Invoice.find(filter)
        .populate('patient', 'pvid firstName lastName phone')
        .populate('visit', 'reason status arrivalTime')
        .populate('hospital', 'name')
        .skip(skip)
        .limit(parseInt(limit, 10))
        .sort({ createdAt: -1 }),
      Invoice.countDocuments(filter),
    ]);
    return ApiResponse.success(res, { invoices, total, page: parseInt(page, 10), limit: parseInt(limit, 10) });
  } catch (err) {
    next(err);
  }
};

/** Get single invoice */
const getInvoiceById = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('patient')
      .populate('visit')
      .populate('admission')
      .populate('hospital', 'name address')
      .populate('paymentAllocations.payment');
    if (!invoice) return ApiResponse.error(res, 'Invoice not found.', 404);
    if (req.user.role === 'HOSPITAL_ADMIN' && invoice.hospital._id.toString() !== req.user.hospital?.toString()) {
      return ApiResponse.error(res, 'Forbidden.', 403);
    }
    return ApiResponse.success(res, invoice);
  } catch (err) {
    next(err);
  }
};

/** Create invoice (draft) with optional items */
const createInvoice = async (req, res, next) => {
  try {
    const { patientId, visitId, admissionId, hospitalId, items: itemsBody, notes } = req.body;
    const facilityId = hospitalId || req.user.hospital;
    if (!facilityId) return ApiResponse.error(res, 'Hospital is required.', 400);
    const patient = await Patient.findById(patientId);
    if (!patient) return ApiResponse.error(res, 'Patient not found.', 404);

    const items = (itemsBody || []).map((it) => {
      const qty = it.quantity ?? 1;
      const unitPrice = it.unitPrice ?? 0;
      return {
        description: it.description || 'Service',
        servicePrice: it.servicePriceId,
        quantity: qty,
        unitPrice,
        amount: qty * unitPrice,
        category: it.category,
        reference: it.reference,
      };
    });
    const subtotal = items.reduce((s, i) => s + i.amount, 0);
    const total = subtotal - (req.body.discount || 0) + (req.body.tax || 0);

    const invoice = await Invoice.create({
      invoiceNumber: await generateInvoiceNumber(facilityId),
      patient: patientId,
      visit: visitId || undefined,
      admission: admissionId || undefined,
      hospital: facilityId,
      items,
      subtotal,
      discount: req.body.discount || 0,
      tax: req.body.tax || 0,
      total,
      balance: total,
      status: 'draft',
      notes,
      createdBy: req.user._id,
    });
    await audit(req, { action: 'create', resource: 'Invoice', resourceId: invoice._id.toString(), details: { patientId, total } });
    const populated = await Invoice.findById(invoice._id).populate('patient', 'pvid firstName lastName').populate('hospital', 'name');
    return ApiResponse.success(res, populated, 'Invoice created.', 201);
  } catch (err) {
    next(err);
  }
};

/** Add line item to invoice (draft only) */
const addInvoiceItem = async (req, res, next) => {
  try {
    const { description, servicePriceId, quantity, unitPrice, category, reference } = req.body;
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return ApiResponse.error(res, 'Invoice not found.', 404);
    if (invoice.status !== 'draft') return ApiResponse.error(res, 'Only draft invoices can be edited.', 400);
    const qty = quantity ?? 1;
    const price = unitPrice ?? 0;
    const amount = qty * price;
    invoice.items.push({
      description: description || 'Service',
      servicePrice: servicePriceId,
      quantity: qty,
      unitPrice: price,
      amount,
      category,
      reference,
    });
    invoice.subtotal += amount;
    invoice.total = invoice.subtotal - invoice.discount + invoice.tax;
    invoice.balance = invoice.total - invoice.amountPaid;
    await invoice.save();
    await audit(req, { action: 'update', resource: 'Invoice', resourceId: invoice._id.toString(), details: { addedItem: amount } });
    const populated = await Invoice.findById(invoice._id).populate('patient', 'pvid firstName lastName').populate('items.servicePrice');
    return ApiResponse.success(res, populated, 'Line item added.');
  } catch (err) {
    next(err);
  }
};

/** Issue invoice (draft -> issued) */
const issueInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate('patient', 'pvid firstName lastName');
    if (!invoice) return ApiResponse.error(res, 'Invoice not found.', 404);
    if (invoice.status !== 'draft') return ApiResponse.error(res, 'Only draft invoices can be issued.', 400);
    invoice.status = 'issued';
    await invoice.save({ validateBeforeSave: false });
    await audit(req, { action: 'issue', resource: 'Invoice', resourceId: invoice._id.toString() });
    return ApiResponse.success(res, invoice, 'Invoice issued.');
  } catch (err) {
    next(err);
  }
};

/** Allocate payment to invoice (partial or full) */
const allocatePayment = async (req, res, next) => {
  try {
    const { paymentId, amount } = req.body;
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return ApiResponse.error(res, 'Invoice not found.', 404);
    if (invoice.status === 'cancelled') return ApiResponse.error(res, 'Cannot allocate to cancelled invoice.', 400);
    const payment = await Payment.findById(paymentId);
    if (!payment) return ApiResponse.error(res, 'Payment not found.', 404);
    if (payment.status !== 'completed') return ApiResponse.error(res, 'Only completed payments can be allocated.', 400);

    const allocAmount = Math.min(Number(amount) || payment.amount, invoice.balance, payment.amount);
    if (allocAmount <= 0) return ApiResponse.error(res, 'No amount to allocate.', 400);

    invoice.paymentAllocations = invoice.paymentAllocations || [];
    invoice.paymentAllocations.push({ payment: payment._id, amount: allocAmount });
    invoice.amountPaid += allocAmount;
    invoice.balance = invoice.total - invoice.amountPaid;
    if (invoice.balance <= 0) {
      invoice.status = 'paid';
      invoice.paidAt = new Date();
    } else {
      invoice.status = 'partially_paid';
    }
    await invoice.save();
    await audit(req, {
      action: 'allocate_payment',
      resource: 'Invoice',
      resourceId: invoice._id.toString(),
      details: { paymentId, amount: allocAmount },
    });
    const populated = await Invoice.findById(invoice._id).populate('patient', 'pvid firstName lastName').populate('paymentAllocations.payment');
    return ApiResponse.success(res, populated, 'Payment allocated.');
  } catch (err) {
    next(err);
  }
};

/** Refund processing: create refund payment and optionally adjust invoice */
const processRefund = async (req, res, next) => {
  try {
    const { amount, reason } = req.body;
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return ApiResponse.error(res, 'Invoice not found.', 404);
    const refundAmount = Math.min(Number(amount) || 0, invoice.amountPaid);
    if (refundAmount <= 0) return ApiResponse.error(res, 'Invalid refund amount.', 400);

    const refundPayment = await Payment.create({
      amount: -refundAmount,
      currency: 'NGN',
      status: 'completed',
      paymentMethod: 'refund',
      patient: invoice.patient,
      paidBy: req.user._id,
      reference: `REFUND-${invoice.invoiceNumber}-${Date.now()}`,
      metadata: { type: 'refund', invoice: invoice._id, reason: reason || 'Refund' },
      paidAt: new Date(),
    });

    invoice.amountPaid -= refundAmount;
    invoice.balance = invoice.total - invoice.amountPaid;
    invoice.status = invoice.amountPaid <= 0 ? 'refunded' : 'partially_paid';
    invoice.paymentAllocations = invoice.paymentAllocations || [];
    invoice.paymentAllocations.push({ payment: refundPayment._id, amount: -refundAmount });
    await invoice.save();
    await audit(req, {
      action: 'refund',
      resource: 'Invoice',
      resourceId: invoice._id.toString(),
      details: { amount: refundAmount, reason },
    });
    const populated = await Invoice.findById(invoice._id).populate('patient', 'pvid firstName lastName');
    return ApiResponse.success(res, populated, 'Refund processed.');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getInvoices,
  getInvoiceById,
  createInvoice,
  addInvoiceItem,
  issueInvoice,
  allocatePayment,
  processRefund,
};
