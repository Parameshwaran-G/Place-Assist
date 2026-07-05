const mongoose = require('mongoose');

const PracticeProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    solvedCount: {
      easy: { type: Number, default: 0 },
      medium: { type: Number, default: 0 },
      hard: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
    },
    dsaReadinessScore: {
      type: Number,
      default: 0, // out of 100
    },
    placementReadinessScore: {
      type: Number,
      default: 0, // out of 100
    },
    activeDaysCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PracticeProgress', PracticeProgressSchema);
