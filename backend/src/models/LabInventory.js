const mongoose = require('mongoose');

const labInventorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    quantity: { type: Number, default: 0 },
    reorderLevel: { type: Number, default: 10 },
    unit: { type: String, default: 'unit' },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  },
  { timestamps: true }
);

labInventorySchema.index({ hospital: 1 });

module.exports = mongoose.model('LabInventory', labInventorySchema);
