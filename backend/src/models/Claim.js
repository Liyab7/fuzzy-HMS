const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema(
  {
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'HealthPlanMember', required: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    type: { type: String, trim: true }, // consultation, lab, pharmacy, etc.
    description: { type: String },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
    prescription: { type: mongoose.Schema.Types.ObjectId, ref: 'Prescription' },
    labRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'LabRequest' },
    status: {
      type: String,
      enum: ['submitted', 'processing', 'approved', 'rejected', 'paid'],
      default: 'submitted',
    },
    processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    processedAt: { type: Date },
    rejectionReason: { type: String },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  },
  { timestamps: true }
);

claimSchema.index({ member: 1 });
claimSchema.index({ patient: 1 });
claimSchema.index({ status: 1 });
claimSchema.index({ hospital: 1 });

module.exports = mongoose.model('Claim', claimSchema);
