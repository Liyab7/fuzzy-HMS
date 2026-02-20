const mongoose = require('mongoose');

const vitalSignsSchema = new mongoose.Schema(
  {
    recordedAt: { type: Date, default: Date.now },
    bloodPressure: { systolic: Number, diastolic: Number },
    heartRate: Number,
    temperature: Number,
    weight: Number,
    height: Number,
    bmi: Number,
    notes: String,
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { _id: true }
);

const medicalHistoryItemSchema = new mongoose.Schema(
  {
    condition: { type: String, required: true },
    diagnosisDate: Date,
    status: { type: String, enum: ['active', 'resolved', 'chronic'], default: 'active' },
    notes: String,
  },
  { _id: true }
);

const documentSchema = new mongoose.Schema(
  {
    type: { type: String, required: true }, // e.g. insurance_card, medical_record
    url: { type: String, required: true },
    name: { type: String },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const patientSchema = new mongoose.Schema(
  {
    // Optional: linked user account (null for walk-in / non-registered patients)
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    // Unique Patient ID (PVID) - facility-scoped; required for HMS tracking
    pvid: { type: String, trim: true, sparse: true },
    // Legacy / old system patient ID reference
    oldPatientId: { type: String, trim: true },
    // Demographics when user is not linked (walk-in)
    firstName: { type: String, trim: true },
    lastName: { type: String, trim: true },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['male', 'female', 'other'] },
    bloodGroup: { type: String, trim: true },
    address: {
      street: String,
      city: String,
      state: String,
      country: { type: String, default: 'Nigeria' },
      postalCode: String,
    },
    allergies: [String],
    medicalHistory: [medicalHistoryItemSchema],
    vitalSigns: [vitalSignsSchema],
    documents: [documentSchema],
    familyDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    emergencyContact: {
      name: String,
      phone: String,
      relationship: String,
    },
    insuranceProvider: { type: String },
    insuranceId: { type: String },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  },
  { timestamps: true }
);

patientSchema.index({ user: 1 });
patientSchema.index({ pvid: 1, hospital: 1 }, { unique: true, sparse: true });
patientSchema.index({ familyDoctor: 1 });
patientSchema.index({ hospital: 1 });
patientSchema.index({ phone: 1, hospital: 1 });
patientSchema.index({ email: 1, hospital: 1 });
patientSchema.index({ dateOfBirth: 1 });
patientSchema.index({ insuranceId: 1 });
patientSchema.index({ lastName: 1, firstName: 1 });

patientSchema.virtual('displayName').get(function () {
  if (this.firstName || this.lastName) return [this.firstName, this.lastName].filter(Boolean).join(' ').trim();
  if (this.user && this.user.firstName) return [this.user.firstName, this.user.lastName].filter(Boolean).join(' ').trim();
  return this.pvid || 'Unknown';
});

patientSchema.set('toJSON', { virtuals: true });
patientSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Patient', patientSchema);
