const mongoose = require('mongoose');

const careCoordinatorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  },
  { timestamps: true }
);

careCoordinatorSchema.index({ user: 1 });
careCoordinatorSchema.index({ hospital: 1 });

module.exports = mongoose.model('CareCoordinator', careCoordinatorSchema);
