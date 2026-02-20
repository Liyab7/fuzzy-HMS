const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, trim: true },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    ward: { type: mongoose.Schema.Types.ObjectId, ref: 'Ward' },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    roomType: { type: String, enum: ['consultation', 'procedure', 'inpatient', 'other'], default: 'consultation' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

roomSchema.index({ hospital: 1 });
roomSchema.index({ ward: 1 });
roomSchema.index({ name: 1, hospital: 1 }, { unique: true });

module.exports = mongoose.model('Room', roomSchema);
