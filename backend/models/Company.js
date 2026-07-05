const mongoose = require('mongoose');

const CompanySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['Product', 'Service', 'MAANG', 'Startup'],
      default: 'Service',
    },
    interviewPattern: {
      type: String,
      default: '',
    },
    rounds: [{ type: String }],
    codingDifficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard', 'Very Hard'],
      default: 'Medium',
    },
    aptitudeLevel: {
      type: String,
      enum: ['Basic', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    frequentlyAskedTopics: [{ type: String }],
    preparationTimeline: {
      type: String,
      default: '4-6 weeks',
    },
    prepPlan: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    generatedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Company', CompanySchema);
