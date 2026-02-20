const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    specialization: { type: String, trim: true },
    licenseNumber: { type: String, trim: true },
    qualifications: [String],
    consultationFee: { type: Number, default: 0 },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    isAcceptingPatients: { type: Boolean, default: true },
  },
  { timestamps: true }
);

doctorSchema.index({ user: 1 });
doctorSchema.index({ hospital: 1 });
doctorSchema.index({ department: 1 });
doctorSchema.index({ specialization: 1 });

module.exports = mongoose.model('Doctor', doctorSchema);
