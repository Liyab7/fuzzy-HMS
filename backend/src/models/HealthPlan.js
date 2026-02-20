const mongoose = require('mongoose');

const healthPlanSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, trim: true },
    description: { type: String },
    premium: { type: Number, required: true },
    coverageAmount: { type: Number },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    benefits: [String],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

healthPlanSchema.index({ hospital: 1 });

module.exports = mongoose.model('HealthPlan', healthPlanSchema);
