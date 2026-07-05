const express = require('express');
const { getInterviewSession, submitAnswer, getInterviewHistory } = require('../controllers/interviewController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/session', protect, getInterviewSession);
router.post('/answer', protect, submitAnswer);
router.get('/history', protect, getInterviewHistory);

module.exports = router;
