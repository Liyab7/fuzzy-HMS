const mongoose = require('mongoose');

const healthPlanMemberSchema = new mongoose.Schema(
  {
    plan: { type: mongoose.Schema.Types.ObjectId, ref: 'HealthPlan', required: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    memberId: { type: String, required: true },
    enrollmentDate: { type: Date, default: Date.now },
    status: { type: String, enum: ['active', 'suspended', 'terminated'], default: 'active' },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  },
  { timestamps: true }
);

healthPlanMemberSchema.index({ plan: 1 });
healthPlanMemberSchema.index({ patient: 1 });
healthPlanMemberSchema.index({ memberId: 1, hospital: 1 }, { unique: true });

module.exports = mongoose.model('HealthPlanMember', healthPlanMemberSchema);
