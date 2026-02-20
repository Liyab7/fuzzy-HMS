const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema(
  {
    staff: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    shiftType: { type: String, enum: ['morning', 'afternoon', 'night', 'full'], default: 'full' },
    isAvailable: { type: Boolean, default: true },
    notes: { type: String },
  },
  { timestamps: true }
);

scheduleSchema.index({ staff: 1 });
scheduleSchema.index({ date: 1 });
scheduleSchema.index({ staff: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Schedule', scheduleSchema);
