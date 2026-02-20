const mongoose = require('mongoose');

const rewardSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String },
    pointsRequired: { type: Number, required: true },
    type: { type: String, trim: true },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const rewardClaimSchema = new mongoose.Schema(
  {
    reward: { type: mongoose.Schema.Types.ObjectId, ref: 'Reward', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    claimedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['pending', 'fulfilled'], default: 'pending' },
  },
  { timestamps: true }
);

rewardClaimSchema.index({ user: 1 });
rewardClaimSchema.index({ reward: 1 });

const Reward = mongoose.model('Reward', rewardSchema);
const RewardClaim = mongoose.model('RewardClaim', rewardClaimSchema);

module.exports = { Reward, RewardClaim };
