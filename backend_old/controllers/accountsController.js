const db = require('../config/db');
const { getAdapter } = require('../services/platformService');
const { syncAccount, upsertDailyMetric } = require('../services/syncService');
const mock = require('../services/mockDataService');

async function listAccounts(req, res, next) {
  try {
    const { rows } = await db.query(
      `SELECT a.*, p.name AS platform, p.display_name AS platform_display_name, p.color AS platform_color
       FROM accounts a JOIN platforms p ON p.id = a.platform_id
       WHERE a.is_active = TRUE
       ORDER BY a.follower_count DESC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function getAccount(req, res, next) {
  try {
    const { rows } = await db.query(
      `SELECT a.*, p.name AS platform, p.display_name AS platform_display_name, p.color AS platform_color
       FROM accounts a JOIN platforms p ON p.id = a.platform_id WHERE a.id = $1`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Account not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function createAccount(req, res, next) {
  const { platform, username } = req.body;
  if (!platform || !username) {
    return res.status(400).json({ error: 'platform and username are required' });
  }
  try {
    const { rows: platformRows } = await db.query('SELECT id FROM platforms WHERE name = $1', [platform]);
    if (platformRows.length === 0) return res.status(400).json({ error: `Unknown platform: ${platform}` });
    const platformId = platformRows[0].id;

    const adapter = getAdapter(platform);
    const profile = await adapter.fetchProfile(username);

    const { rows } = await db.query(
      `INSERT INTO accounts (platform_id, username, display_name, avatar_url, external_id, follower_count, following_count, last_synced_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,NOW())
       ON CONFLICT (platform_id, username) DO UPDATE SET is_active = TRUE
       RETURNING *`,
      [platformId, profile.username, profile.display_name, profile.avatar_url, profile.external_id,
        profile.follower_count, profile.following_count]
    );
    const account = rows[0];

    // Backfill 90 days of history and recent posts so charts populate immediately
    const series = await adapter.fetchDailyMetricsSeries(profile.follower_count, 90);
    for (const day of series) await upsertDailyMetric(account.id, day);

    const posts = await adapter.fetchRecentPosts(profile.external_id, username, 20);
    for (const post of posts) {
      await db.query(
        `INSERT INTO posts (account_id, external_id, content, media_url, post_type, posted_at, likes, comments, shares, impressions, engagement_rate)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (account_id, external_id) DO NOTHING`,
        [account.id, post.external_id, post.content, post.media_url, post.post_type, post.posted_at,
          post.likes, post.comments, post.shares, post.impressions, post.engagement_rate]
      );
    }

    res.status(201).json({ ...account, data_source: profile.source || 'mock' });
  } catch (err) {
    next(err);
  }
}

async function deleteAccount(req, res, next) {
  try {
    await db.query('UPDATE accounts SET is_active = FALSE WHERE id = $1', [req.params.id]);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

async function syncAccountHandler(req, res, next) {
  try {
    const result = await syncAccount(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { listAccounts, getAccount, createAccount, deleteAccount, syncAccountHandler };
