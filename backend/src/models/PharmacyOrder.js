const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    medication: { type: mongoose.Schema.Types.ObjectId, ref: 'Medication', required: true },
    quantity: { type: Number, required: true },
    unitPrice: { type: Number },
    dispensedQuantity: { type: Number, default: 0 },
  },
  { _id: true }
);

const pharmacyOrderSchema = new mongoose.Schema(
  {
    prescription: { type: mongoose.Schema.Types.ObjectId, ref: 'Prescription' },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    status: {
      type: String,
      enum: ['pending', 'dispensing', 'dispensed', 'out-for-delivery', 'cancelled'],
      default: 'pending',
    },
    dispensedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    dispensedAt: { type: Date },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  },
  { timestamps: true }
);

pharmacyOrderSchema.index({ patient: 1 });
pharmacyOrderSchema.index({ prescription: 1 });
pharmacyOrderSchema.index({ hospital: 1 });
pharmacyOrderSchema.index({ status: 1 });

module.exports = mongoose.model('PharmacyOrder', pharmacyOrderSchema);
