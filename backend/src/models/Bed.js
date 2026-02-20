const mongoose = require('mongoose');

const BED_STATUS = ['available', 'occupied', 'reserved', 'maintenance'];

const bedSchema = new mongoose.Schema(
  {
    bedNumber: { type: String, required: true, trim: true },
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    ward: { type: mongoose.Schema.Types.ObjectId, ref: 'Ward' },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    status: { type: String, enum: BED_STATUS, default: 'available' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

bedSchema.index({ room: 1 });
bedSchema.index({ hospital: 1, status: 1 });
bedSchema.index({ bedNumber: 1, room: 1 }, { unique: true });

module.exports = mongoose.model('Bed', bedSchema);
module.exports.BED_STATUS = BED_STATUS;
