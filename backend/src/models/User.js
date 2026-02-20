const mongoose = require('mongoose');
const { hashPassword } = require('../utils/hashPassword');

// HMS roles: Super Admin, Facility Administrator, Doctor, Nurse/OPD, Lab, Pharmacist, Billing, Accounts/Finance, Records Officer, Patient
const ROLES = [
  'SUPER_ADMIN',
  'HOSPITAL_ADMIN',      // Facility Administrator
  'DOCTOR',
  'NURSE',
  'LAB_TECHNICIAN',
  'PHARMACIST',
  'BILLING_OFFICER',
  'ACCOUNTS_FINANCE',
  'RECORDS_OFFICER',
  'CARE_COORDINATOR',
  'PATIENT',
];

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ROLES,
      required: true,
    },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    profilePicture: { type: String },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    isEmailVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
    lastLoginLocation: { type: String, trim: true },
    failedLoginAttempts: { type: Number, default: 0 },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    refreshToken: { type: String, select: false },
  },
  { timestamps: true }
);

userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ hospital: 1 });
userSchema.index({ department: 1 });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await hashPassword(this.password);
});

userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('User', userSchema);
