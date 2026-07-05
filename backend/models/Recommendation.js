const mongoose = require('mongoose');

const RecommendationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      required: true,
    },
    roleTitle: {
      type: String,
      required: true,
    },
    recommendations: [
      {
        title: {
          type: String,
          required: true,
        },
        type: {
          type: String,
          enum: ['Course', 'YouTube', 'Documentation', 'Book', 'Practice Website', 'Roadmap'],
          required: true,
        },
        url: {
          type: String,
          default: '',
        },
        difficulty: {
          type: String,
          enum: ['Beginner', 'Intermediate', 'Advanced'],
          required: true,
        },
        duration: {
          type: String,
          required: true, // e.g. "10 hours", "3 weeks"
        },
        priority: {
          type: String,
          enum: ['High', 'Medium', 'Low'],
          required: true,
        },
        completed: {
          type: Boolean,
          default: false,
        }
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Recommendation', RecommendationSchema);
