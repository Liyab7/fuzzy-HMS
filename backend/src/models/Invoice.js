const mongoose = require('mongoose');

const invoiceItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true },
    servicePrice: { type: mongoose.Schema.Types.ObjectId, ref: 'ServicePrice' },
    quantity: { type: Number, default: 1, min: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
    amount: { type: Number, required: true, min: 0 },
    category: { type: String }, // consultation, lab, imaging, pharmacy, admission, bed, procedure
    reference: { type: mongoose.Schema.Types.Mixed }, // e.g. { type: 'LabRequest', id: ... }
  },
  { _id: true }
);

const paymentAllocationSchema = new mongoose.Schema(
  {
    payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment', required: true },
    amount: { type: Number, required: true, min: 0 },
    allocatedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, trim: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    visit: { type: mongoose.Schema.Types.ObjectId, ref: 'Visit' },
    admission: { type: mongoose.Schema.Types.ObjectId, ref: 'Admission' },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    items: [invoiceItemSchema],
    subtotal: { type: Number, required: true, min: 0, default: 0 },
    discount: { type: Number, default: 0, min: 0 },
    tax: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0, default: 0 },
    amountPaid: { type: Number, default: 0, min: 0 },
    balance: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['draft', 'issued', 'partially_paid', 'paid', 'cancelled', 'refunded'],
      default: 'draft',
    },
    dueDate: { type: Date },
    paidAt: { type: Date },
    paymentAllocations: [paymentAllocationSchema],
    notes: { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

invoiceSchema.index({ patient: 1 });
invoiceSchema.index({ hospital: 1 });
invoiceSchema.index({ invoiceNumber: 1, hospital: 1 }, { unique: true, sparse: true });
invoiceSchema.index({ status: 1 });
invoiceSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Invoice', invoiceSchema);
