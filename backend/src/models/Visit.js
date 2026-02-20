const mongoose = require('mongoose');

// Flow board status types per HMS spec
const VISIT_STATUS = [
  'arrived',
  'waiting',
  'in-consultation',
  'lab-ordered',
  'lab-completed',
  'pharmacy-pending',
  'checked-out',
  'admission',
  'discharged',
];

const VISIT_TYPES = ['new-patient', 'review', 'emergency', 'walk-in'];

const visitSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, trim: true },
    visitType: { type: String, enum: VISIT_TYPES, default: 'review' },
    status: { type: String, enum: VISIT_STATUS, default: 'arrived' },
    statusUpdatedAt: { type: Date, default: Date.now },
    examRoom: { type: String, trim: true },
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' },
    arrivalTime: { type: Date, default: Date.now },
    consultationStartTime: { type: Date },
    checkOutTime: { type: Date },
    isInpatient: { type: Boolean, default: false },
    admission: { type: mongoose.Schema.Types.ObjectId, ref: 'Admission' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

visitSchema.index({ patient: 1 });
visitSchema.index({ hospital: 1, status: 1 });
visitSchema.index({ provider: 1 });
visitSchema.index({ appointment: 1 }, { sparse: true });
visitSchema.index({ arrivalTime: -1 });
visitSchema.index({ hospital: 1, arrivalTime: -1 });
visitSchema.index({ room: 1 });
visitSchema.index({ department: 1 });

module.exports = mongoose.model('Visit', visitSchema);
module.exports.VISIT_STATUS = VISIT_STATUS;
module.exports.VISIT_TYPES = VISIT_TYPES;
