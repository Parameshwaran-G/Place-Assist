const express = require('express');
const { getCompanyList, getCompanyPrepPlan } = require('../controllers/companyController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/list', protect, getCompanyList);
router.get('/:name', protect, getCompanyPrepPlan);

module.exports = router;
