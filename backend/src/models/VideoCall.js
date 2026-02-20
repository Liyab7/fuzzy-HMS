const mongoose = require('mongoose');

const videoCallSchema = new mongoose.Schema(
  {
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    roomId: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ['initiated', 'ongoing', 'ended', 'missed'],
      default: 'initiated',
    },
    startedAt: { type: Date },
    endedAt: { type: Date },
    duration: { type: Number },
  },
  { timestamps: true }
);

videoCallSchema.index({ appointment: 1 });
videoCallSchema.index({ roomId: 1 });
videoCallSchema.index({ status: 1 });

module.exports = mongoose.model('VideoCall', videoCallSchema);
