const mongoose = require('mongoose');

const SkillGapSchema = new mongoose.Schema(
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
    gaps: [
      {
        concept: {
          type: String,
          required: true,
        },
        description: {
          type: String,
          required: true,
        },
        severity: {
          type: String,
          enum: ['Critical', 'Important', 'Optional'],
          required: true,
        },
        status: {
          type: String,
          enum: ['Pending', 'Learning', 'Mastered'],
          default: 'Pending',
        }
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('SkillGap', SkillGapSchema);
