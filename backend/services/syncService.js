const db = require('../config/db');
const { getAdapter } = require('./platformService');

async function syncAccount(accountId) {
  const { rows } = await db.query(
    `SELECT a.*, p.name AS platform_name FROM accounts a
     JOIN platforms p ON p.id = a.platform_id
     WHERE a.id = $1`,
    [accountId]
  );
  if (rows.length === 0) throw new Error('Account not found');
  const account = rows[0];
  const adapter = getAdapter(account.platform_name);

  const profile = await adapter.fetchProfile(account.username);

  await db.query(
    `UPDATE accounts SET display_name = $1, avatar_url = $2, external_id = $3,
     follower_count = $4, following_count = $5, last_synced_at = NOW()
     WHERE id = $6`,
    [profile.display_name, profile.avatar_url, profile.external_id, profile.follower_count, profile.following_count, accountId]
  );

  const posts = await adapter.fetchRecentPosts(profile.external_id, account.username, 20);
  for (const post of posts) {
    await db.query(
      `INSERT INTO posts (account_id, external_id, content, media_url, post_type, posted_at, likes, comments, shares, impressions, engagement_rate)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       ON CONFLICT (account_id, external_id) DO UPDATE SET
         likes = EXCLUDED.likes, comments = EXCLUDED.comments, shares = EXCLUDED.shares,
         impressions = EXCLUDED.impressions, engagement_rate = EXCLUDED.engagement_rate`,
      [accountId, post.external_id, post.content, post.media_url, post.post_type, post.posted_at,
        post.likes, post.comments, post.shares, post.impressions, post.engagement_rate]
    );
  }

  // Append today's metrics snapshot (upsert so re-syncing same day is safe)
  const todaySeries = await adapter.fetchDailyMetricsSeries(profile.follower_count, 1);
  const todayMetric = todaySeries[todaySeries.length - 1];
  await upsertDailyMetric(accountId, todayMetric);

  return { account_id: accountId, synced_posts: posts.length, source: profile.source };
}

async function upsertDailyMetric(accountId, m) {
  await db.query(
    `INSERT INTO metrics_daily (account_id, date, followers, following, posts_count, impressions, reach, likes, comments, shares, profile_views, engagement_rate)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
     ON CONFLICT (account_id, date) DO UPDATE SET
       followers = EXCLUDED.followers, following = EXCLUDED.following, posts_count = EXCLUDED.posts_count,
       impressions = EXCLUDED.impressions, reach = EXCLUDED.reach, likes = EXCLUDED.likes,
       comments = EXCLUDED.comments, shares = EXCLUDED.shares, profile_views = EXCLUDED.profile_views,
       engagement_rate = EXCLUDED.engagement_rate`,
    [accountId, m.date, m.followers, m.following, m.posts_count, m.impressions, m.reach,
      m.likes, m.comments, m.shares, m.profile_views, m.engagement_rate]
  );
}

async function syncAllAccounts() {
  const { rows } = await db.query('SELECT id FROM accounts WHERE is_active = TRUE');
  const results = [];
  for (const row of rows) {
    try {
      results.push(await syncAccount(row.id));
    } catch (err) {
      results.push({ account_id: row.id, error: err.message });
    }
  }
  return results;
}

module.exports = { syncAccount, syncAllAccounts, upsertDailyMetric };
