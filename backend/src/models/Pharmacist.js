const mongoose = require('mongoose');

const pharmacistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    licenseNumber: { type: String, trim: true },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  },
  { timestamps: true }
);

pharmacistSchema.index({ user: 1 });
pharmacistSchema.index({ hospital: 1 });

module.exports = mongoose.model('Pharmacist', pharmacistSchema);
