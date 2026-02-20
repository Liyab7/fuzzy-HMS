const mongoose = require('mongoose');

const dailyNoteSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    note: { type: String, required: true },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    vitals: {
      bloodPressure: String,
      heartRate: Number,
      temperature: Number,
      weight: Number,
    },
  },
  { _id: true }
);

const admissionSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    ward: { type: mongoose.Schema.Types.ObjectId, ref: 'Ward' },
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' },
    bed: { type: mongoose.Schema.Types.ObjectId, ref: 'Bed', required: true },
    admittingDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    visit: { type: mongoose.Schema.Types.ObjectId, ref: 'Visit' },
    admissionDate: { type: Date, required: true, default: Date.now },
    estimatedDischarge: { type: Date },
    actualDischarge: { type: Date },
    status: {
      type: String,
      enum: ['admitted', 'discharged', 'transferred', 'absconded', 'died'],
      default: 'admitted',
    },
    admissionNotes: { type: String },
    dischargeSummary: { type: String },
    dischargePrescription: { type: mongoose.Schema.Types.ObjectId, ref: 'Prescription' },
    dailyNotes: [dailyNoteSchema],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

admissionSchema.index({ patient: 1 });
admissionSchema.index({ hospital: 1, status: 1 });
admissionSchema.index({ bed: 1 });
admissionSchema.index({ admissionDate: -1 });

module.exports = mongoose.model('Admission', admissionSchema);
