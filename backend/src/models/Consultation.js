const mongoose = require('mongoose');

const consultationSchema = new mongoose.Schema(
  {
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    chiefComplaint: { type: String },
    notes: { type: String },
    diagnosis: { type: String },
    followUpDate: { type: Date },
    status: {
      type: String,
      enum: ['in-progress', 'completed'],
      default: 'in-progress',
    },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

consultationSchema.index({ appointment: 1 });
consultationSchema.index({ patient: 1 });
consultationSchema.index({ doctor: 1 });

module.exports = mongoose.model('Consultation', consultationSchema);
