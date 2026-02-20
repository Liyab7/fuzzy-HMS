const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    appointmentDate: { type: Date, required: true },
    appointmentTime: { type: String, required: true },
    duration: { type: Number, default: 30 },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'],
      default: 'pending',
    },
    type: {
      type: String,
      enum: ['consultation', 'follow-up', 'emergency', 'video-call'],
      required: true,
    },
    visitType: {
      type: String,
      enum: ['new-patient', 'review', 'emergency', 'walk-in'],
    },
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' },
    examRoom: { type: String, trim: true },
    reason: { type: String, required: true },
    notes: { type: String },
    payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    consultation: { type: mongoose.Schema.Types.ObjectId, ref: 'Consultation' },
    videoCall: { type: mongoose.Schema.Types.ObjectId, ref: 'VideoCall' },
    cancelReason: { type: String },
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    cancelledAt: { type: Date },
  },
  { timestamps: true }
);

appointmentSchema.index({ patient: 1 });
appointmentSchema.index({ doctor: 1 });
appointmentSchema.index({ hospital: 1 });
appointmentSchema.index({ appointmentDate: 1 });
appointmentSchema.index({ status: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
