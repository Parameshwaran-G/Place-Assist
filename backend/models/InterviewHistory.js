const mongoose = require('mongoose');

const InterviewQuestionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['Technical', 'HR', 'Behavioral', 'Coding', 'Scenario'],
    required: true,
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    required: true,
  },
  hint: {
    type: String,
    default: '',
  },
  expectedAnswer: {
    type: String,
    default: '',
  },
  userAnswer: {
    type: String,
    default: '',
  },
  score: {
    type: Number, // 0 to 10 scale or 0 to 100
    default: 0,
  },
  feedback: {
    type: String,
    default: '',
  },
});

const InterviewHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    roleTitle: {
      type: String,
      required: true,
    },
    questions: [InterviewQuestionSchema],
    overallScore: {
      type: Number,
      default: 0,
    },
    feedbackSummary: {
      type: String,
      default: '',
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('InterviewHistory', InterviewHistorySchema);
