const mongoose = require('mongoose');

const resultItemSchema = new mongoose.Schema(
  {
    testName: { type: String, required: true },
    value: { type: String },
    unit: { type: String },
    referenceRange: { type: String },
    status: { type: String, enum: ['normal', 'high', 'low', 'critical'] },
    notes: { type: String },
  },
  { _id: true }
);

const labResultSchema = new mongoose.Schema(
  {
    request: { type: mongoose.Schema.Types.ObjectId, ref: 'LabRequest', required: true },
    results: [resultItemSchema],
    notes: { type: String },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
    status: {
      type: String,
      enum: ['pending', 'completed', 'approved'],
      default: 'pending',
    },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

labResultSchema.index({ request: 1 });

module.exports = mongoose.model('LabResult', labResultSchema);
