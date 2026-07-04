const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const {
  listScheduledPosts,
  createScheduledPost,
  cancelScheduledPost,
} = require('../controllers/scheduledPostsController');

router.use(requireAuth);

router.get('/', listScheduledPosts);
router.post('/', createScheduledPost);
router.delete('/:id', cancelScheduledPost);

module.exports = router;
