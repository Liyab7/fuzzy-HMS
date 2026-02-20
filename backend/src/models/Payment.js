const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true },
    currency: { type: String, default: 'NGN' },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded', 'cancelled'],
      default: 'pending',
    },
    paymentMethod: { type: String, default: 'paystack' },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reference: { type: String },
    metadata: {
      type: { type: String }, // consultation, prescription, lab, pharmacy, insurance
      appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
      prescription: { type: mongoose.Schema.Types.ObjectId, ref: 'Prescription' },
      labRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'LabRequest' },
      pharmacyOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'PharmacyOrder' },
    },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

paymentSchema.index({ patient: 1 });
paymentSchema.index({ reference: 1 });
paymentSchema.index({ status: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
