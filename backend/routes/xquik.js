const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/xquikController');

router.post('/import', ctrl.importXquikPosts);

module.exports = router;
