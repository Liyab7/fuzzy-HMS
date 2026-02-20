const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, unique: true, trim: true, uppercase: true },
    address: {
      street: String,
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      country: { type: String, trim: true, default: 'Nigeria' },
      postalCode: String,
    },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    website: { type: String, trim: true },
    licenseNumber: { type: String, trim: true },
    capacity: { type: Number },
    isActive: { type: Boolean, default: true },
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

hospitalSchema.index({ name: 1 });
hospitalSchema.index({ code: 1 });
hospitalSchema.index({ isActive: 1 });

module.exports = mongoose.model('Hospital', hospitalSchema);
