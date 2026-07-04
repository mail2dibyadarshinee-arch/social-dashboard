const db = require('../config/db');

async function getAccountPosts(req, res, next) {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const sort = req.query.sort === 'engagement' ? 'engagement_rate' : 'posted_at';
    const { rows } = await db.query(
      `SELECT * FROM posts WHERE account_id = $1 ORDER BY ${sort} DESC LIMIT $2`,
      [req.params.id, limit]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function getTopPosts(req, res, next) {
  try {
    const limit = Math.min(Number(req.query.limit) || 10, 50);
    const { rows } = await db.query(
      `SELECT p.*, a.username, a.avatar_url, pl.name AS platform, pl.color AS platform_color
       FROM posts p
       JOIN accounts a ON a.id = p.account_id
       JOIN platforms pl ON pl.id = a.platform_id
       WHERE a.is_active = TRUE
       ORDER BY p.engagement_rate DESC
       LIMIT $1`,
      [limit]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAccountPosts, getTopPosts };
