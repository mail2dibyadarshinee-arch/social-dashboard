const db = require('../config/db');

function rangeToDays(range) {
  const map = { '7d': 7, '30d': 30, '90d': 90 };
  return map[range] || 30;
}

// High-level KPIs across all tracked accounts, with % change vs previous period
async function getSummary(req, res, next) {
  try {
    const days = rangeToDays(req.query.range);

    const { rows: totals } = await db.query(
      `SELECT
         (SELECT COALESCE(SUM(follower_count), 0) FROM accounts WHERE is_active = TRUE) AS total_followers,
         (SELECT COUNT(*) FROM accounts WHERE is_active = TRUE) AS total_accounts`
    );

    const { rows: current } = await db.query(
      `SELECT COALESCE(SUM(impressions),0) AS impressions, COALESCE(SUM(likes+comments+shares),0) AS engagements,
              COALESCE(AVG(engagement_rate),0) AS avg_engagement_rate
       FROM metrics_daily m JOIN accounts a ON a.id = m.account_id
       WHERE a.is_active = TRUE AND date >= (CURRENT_DATE - $1::int)`,
      [days]
    );

    const { rows: previous } = await db.query(
      `SELECT COALESCE(SUM(impressions),0) AS impressions, COALESCE(SUM(likes+comments+shares),0) AS engagements
       FROM metrics_daily m JOIN accounts a ON a.id = m.account_id
       WHERE a.is_active = TRUE AND date >= (CURRENT_DATE - $1::int) AND date < (CURRENT_DATE - $2::int)`,
      [days * 2, days]
    );

    const pctChange = (curr, prev) => (prev > 0 ? Number((((curr - prev) / prev) * 100).toFixed(1)) : 0);

    res.json({
      total_followers: Number(totals[0].total_followers),
      total_accounts: Number(totals[0].total_accounts),
      impressions: Number(current[0].impressions),
      impressions_change_pct: pctChange(Number(current[0].impressions), Number(previous[0].impressions)),
      engagements: Number(current[0].engagements),
      engagements_change_pct: pctChange(Number(current[0].engagements), Number(previous[0].engagements)),
      avg_engagement_rate: Number(Number(current[0].avg_engagement_rate).toFixed(3)),
    });
  } catch (err) {
    next(err);
  }
}

// Follower growth across accounts, one series per account, for comparison charts
async function getGrowthComparison(req, res, next) {
  try {
    const days = rangeToDays(req.query.range);
    const { rows } = await db.query(
      `SELECT m.account_id, a.username, pl.name AS platform, pl.color AS platform_color, m.date, m.followers
       FROM metrics_daily m
       JOIN accounts a ON a.id = m.account_id
       JOIN platforms pl ON pl.id = a.platform_id
       WHERE a.is_active = TRUE AND m.date >= (CURRENT_DATE - $1::int)
       ORDER BY m.date ASC`,
      [days]
    );

    const byAccount = {};
    for (const row of rows) {
      if (!byAccount[row.account_id]) {
        byAccount[row.account_id] = {
          account_id: row.account_id,
          username: row.username,
          platform: row.platform,
          platform_color: row.platform_color,
          series: [],
        };
      }
      byAccount[row.account_id].series.push({ date: row.date, followers: row.followers });
    }

    res.json(Object.values(byAccount));
  } catch (err) {
    next(err);
  }
}

// Aggregate engagement per platform, for pie/bar breakdowns
async function getPlatformBreakdown(req, res, next) {
  try {
    const days = rangeToDays(req.query.range);
    const { rows } = await db.query(
      `SELECT pl.name AS platform, pl.color AS platform_color,
              COALESCE(SUM(m.impressions),0) AS impressions,
              COALESCE(SUM(m.likes+m.comments+m.shares),0) AS engagements,
              COALESCE(SUM(a.follower_count),0) AS followers
       FROM platforms pl
       LEFT JOIN accounts a ON a.platform_id = pl.id AND a.is_active = TRUE
       LEFT JOIN metrics_daily m ON m.account_id = a.id AND m.date >= (CURRENT_DATE - $1::int)
       GROUP BY pl.name, pl.color`,
      [days]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

module.exports = { getSummary, getGrowthComparison, getPlatformBreakdown };
