const express = require('express');
const { getRoadmap, toggleTopic } = require('../controllers/roadmapController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getRoadmap);
router.put('/toggle-topic', protect, toggleTopic);

module.exports = router;
