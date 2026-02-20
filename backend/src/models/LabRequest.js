const mongoose = require('mongoose');

const labRequestSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    consultation: { type: mongoose.Schema.Types.ObjectId, ref: 'Consultation' },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
    tests: [{ type: mongoose.Schema.Types.ObjectId, ref: 'LabTest', required: true }],
    status: {
      type: String,
      enum: ['pending', 'sample-collected', 'in-progress', 'completed', 'cancelled'],
      default: 'pending',
    },
    priority: { type: String, enum: ['routine', 'urgent', 'stat'], default: 'routine' },
    clinicalNotes: { type: String },
    sampleCollectedAt: { type: Date },
    sampleCollectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

labRequestSchema.index({ patient: 1 });
labRequestSchema.index({ requestedBy: 1 });
labRequestSchema.index({ hospital: 1 });
labRequestSchema.index({ status: 1 });

module.exports = mongoose.model('LabRequest', labRequestSchema);
