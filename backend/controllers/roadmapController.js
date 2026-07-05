const Roadmap = require('../models/Roadmap');

/**
 * @desc    Get user's roadmap for target role
 * @route   GET /api/roadmap
 * @access  Private
 */
exports.getRoadmap = async (req, res, next) => {
  try {
    const roadmap = await Roadmap.findOne({ user: req.user.id }).sort({ createdAt: -1 });
    
    if (!roadmap) {
      return res.status(200).json({ success: true, roadmap: null, message: 'No roadmap generated yet' });
    }

    res.status(200).json({
      success: true,
      roadmap,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle checkmark for a topic inside a specific week
 * @route   PUT /api/roadmap/toggle-topic
 * @access  Private
 */
exports.toggleTopic = async (req, res, next) => {
  try {
    const { weekNumber, topicId, completed } = req.body;

    if (weekNumber === undefined || !topicId) {
      return res.status(400).json({ success: false, message: 'Please provide weekNumber and topicId' });
    }

    const roadmap = await Roadmap.findOne({ user: req.user.id });
    if (!roadmap) {
      return res.status(404).json({ success: false, message: 'Roadmap not found' });
    }

    // Find correct week
    const week = roadmap.weeks.find(w => w.weekNumber === weekNumber);
    if (!week) {
      return res.status(404).json({ success: false, message: 'Specified week not found' });
    }

    // Find correct topic inside week
    const topic = week.topics.id(topicId);
    if (!topic) {
      return res.status(404).json({ success: false, message: 'Specified topic not found' });
    }

    // Toggle state
    topic.completed = completed !== undefined ? completed : !topic.completed;

    // Save will trigger the roadmap pre-save hook which updates completion percentage
    await roadmap.save();

    res.status(200).json({
      success: true,
      message: 'Topic status toggled successfully',
      roadmap,
    });
  } catch (error) {
    next(error);
  }
};
