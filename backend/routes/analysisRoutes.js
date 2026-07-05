const express = require('express');
const { triggerAnalysis, getDashboardData } = require('../controllers/analysisController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/trigger', protect, triggerAnalysis);
router.get('/dashboard', protect, getDashboardData);

module.exports = router;
