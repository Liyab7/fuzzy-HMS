const mongoose = require('mongoose');

const SERVICE_CATEGORY = [
  'consultation',
  'lab',
  'imaging',
  'pharmacy',
  'admission',
  'bed',
  'procedure',
  'other',
];

const servicePriceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, trim: true },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    category: { type: String, enum: SERVICE_CATEGORY, required: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'NGN' },
    description: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

servicePriceSchema.index({ hospital: 1, category: 1 });
servicePriceSchema.index({ code: 1, hospital: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('ServicePrice', servicePriceSchema);
module.exports.SERVICE_CATEGORY = SERVICE_CATEGORY;
