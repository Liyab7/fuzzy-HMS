const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    contactPerson: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    address: { type: String },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

supplierSchema.index({ hospital: 1 });

module.exports = mongoose.model('Supplier', supplierSchema);
