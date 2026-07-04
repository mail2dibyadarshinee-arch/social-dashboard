const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/metricsController');

router.get('/:id', ctrl.getAccountMetrics);

module.exports = router;
