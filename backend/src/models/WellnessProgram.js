const mongoose = require('mongoose');

const wellnessProgramSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    coordinator: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    maxParticipants: { type: Number },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

wellnessProgramSchema.index({ coordinator: 1 });
wellnessProgramSchema.index({ hospital: 1 });

module.exports = mongoose.model('WellnessProgram', wellnessProgramSchema);
