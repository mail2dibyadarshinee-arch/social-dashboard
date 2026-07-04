const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/analyticsController');

router.get('/summary', ctrl.getSummary);
router.get('/growth', ctrl.getGrowthComparison);
router.get('/platform-breakdown', ctrl.getPlatformBreakdown);

module.exports = router;
