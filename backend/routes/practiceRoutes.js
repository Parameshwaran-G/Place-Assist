const express = require('express');
const { getPracticeStats, syncCodingProfiles } = require('../controllers/practiceController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/stats', protect, getPracticeStats);
router.post('/sync', protect, syncCodingProfiles);

module.exports = router;
