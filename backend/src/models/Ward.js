const mongoose = require('mongoose');

const wardSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, trim: true },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    description: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

wardSchema.index({ hospital: 1 });
wardSchema.index({ name: 1, hospital: 1 }, { unique: true });

module.exports = mongoose.model('Ward', wardSchema);
