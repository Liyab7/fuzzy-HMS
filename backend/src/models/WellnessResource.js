const mongoose = require('mongoose');

const wellnessResourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String },
    type: { type: String, trim: true },
    url: { type: String },
    program: { type: mongoose.Schema.Types.ObjectId, ref: 'WellnessProgram' },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

wellnessResourceSchema.index({ program: 1 });

module.exports = mongoose.model('WellnessResource', wellnessResourceSchema);
