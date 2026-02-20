const mongoose = require('mongoose');

const wellnessActivitySchema = new mongoose.Schema(
  {
    program: { type: mongoose.Schema.Types.ObjectId, ref: 'WellnessProgram', required: true },
    participant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    activityType: { type: String, required: true },
    description: { type: String },
    completedAt: { type: Date, default: Date.now },
    metrics: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

wellnessActivitySchema.index({ program: 1 });
wellnessActivitySchema.index({ participant: 1 });

module.exports = mongoose.model('WellnessActivity', wellnessActivitySchema);
