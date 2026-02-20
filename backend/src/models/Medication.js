const mongoose = require('mongoose');

const medicationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    genericName: { type: String, trim: true },
    brand: { type: String, trim: true },
    form: { type: String, trim: true }, // tablet, syrup, injection
    strength: { type: String, trim: true },
    unit: { type: String, trim: true, default: 'unit' },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    quantityInStock: { type: Number, default: 0 },
    reorderLevel: { type: Number, default: 10 },
    unitPrice: { type: Number, default: 0 },
    expiryDate: { type: Date },
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

medicationSchema.index({ hospital: 1 });
medicationSchema.index({ name: 1, hospital: 1 });

module.exports = mongoose.model('Medication', medicationSchema);
