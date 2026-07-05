const mongoose = require('mongoose');

const TopicSchema = new mongoose.Schema({
  topicName: {
    type: String,
    required: true,
  },
  completed: {
    type: Boolean,
    default: false,
  },
});

const WeekSchema = new mongoose.Schema({
  weekNumber: {
    type: Number,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  focusConcepts: [String],
  topics: [TopicSchema],
  estimatedTime: {
    type: String,
    required: true, // e.g. "12-15 hours"
  },
});

const RoadmapSchema = new mongoose.Schema(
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
    weeks: [WeekSchema],
    completionPercentage: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Method to calculate completion percentage before saving
RoadmapSchema.pre('save', function () {
  let totalTopics = 0;
  let completedTopics = 0;

  this.weeks.forEach(week => {
    week.topics.forEach(topic => {
      totalTopics++;
      if (topic.completed) {
        completedTopics++;
      }
    });
  });

  this.completionPercentage = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
});

module.exports = mongoose.model('Roadmap', RoadmapSchema);
