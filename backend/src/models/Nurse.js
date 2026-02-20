const mongoose = require('mongoose');

const nurseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    licenseNumber: { type: String, trim: true },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  },
  { timestamps: true }
);

nurseSchema.index({ user: 1 });
nurseSchema.index({ hospital: 1 });

module.exports = mongoose.model('Nurse', nurseSchema);
