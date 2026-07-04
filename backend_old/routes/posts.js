const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/postsController');

// /top must be registered before /:id so it isn't swallowed by the param route
router.get('/top', ctrl.getTopPosts);
router.get('/:id', ctrl.getAccountPosts);

module.exports = router;
