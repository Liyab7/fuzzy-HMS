const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true },
    amount: { type: Number, required: true },
    email: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'success', 'failed'],
      default: 'pending',
    },
    metadata: { type: mongoose.Schema.Types.Mixed },
    paidAt: { type: Date },
    channel: { type: String },
    authorizationUrl: { type: String },
  },
  { timestamps: true }
);

transactionSchema.index({ reference: 1 });
transactionSchema.index({ email: 1 });
transactionSchema.index({ status: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
