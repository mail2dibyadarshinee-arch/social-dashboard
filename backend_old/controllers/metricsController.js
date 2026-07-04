const db = require('../config/db');

function rangeToDays(range) {
  const map = { '7d': 7, '30d': 30, '90d': 90 };
  return map[range] || 30;
}

async function getAccountMetrics(req, res, next) {
  try {
    const days = rangeToDays(req.query.range);
    const { rows } = await db.query(
      `SELECT date, followers, following, posts_count, impressions, reach, likes, comments, shares, profile_views, engagement_rate
       FROM metrics_daily
       WHERE account_id = $1 AND date >= (CURRENT_DATE - $2::int)
       ORDER BY date ASC`,
      [req.params.id, days]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAccountMetrics };
