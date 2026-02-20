const mongoose = require('mongoose');

const labTestSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, trim: true },
    description: { type: String },
    category: { type: String, trim: true },
    price: { type: Number, default: 0 },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    sampleType: { type: String, trim: true },
    turnaroundTime: { type: String }, // e.g. "24 hours"
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

labTestSchema.index({ hospital: 1 });
labTestSchema.index({ name: 1, hospital: 1 });

module.exports = mongoose.model('LabTest', labTestSchema);
