const db = require('../config/db');
const mock = require('../services/mockDataService');
const { upsertDailyMetric } = require('../services/syncService');

const SEED_ACCOUNTS = [
  { platform: 'twitter', username: 'acme_hq' },
  { platform: 'twitter', username: 'acme_support' },
  { platform: 'instagram', username: 'acme.official' },
  { platform: 'instagram', username: 'acme.behindthescenes' },
];

async function seed() {
  console.log('Seeding database with sample accounts, metrics, and posts...');

  const { rows: platforms } = await db.query('SELECT id, name FROM platforms');
  const platformIdByName = Object.fromEntries(platforms.map((p) => [p.name, p.id]));

  for (const seedAccount of SEED_ACCOUNTS) {
    const profile = mock.generateAccountSeed(seedAccount.username, seedAccount.platform);
    const platformId = platformIdByName[seedAccount.platform];

    const { rows } = await db.query(
      `INSERT INTO accounts (platform_id, username, display_name, avatar_url, external_id, follower_count, following_count, last_synced_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,NOW())
       ON CONFLICT (platform_id, username) DO UPDATE SET
         display_name = EXCLUDED.display_name, follower_count = EXCLUDED.follower_count
       RETURNING id`,
      [platformId, profile.username, profile.display_name, profile.avatar_url, profile.external_id,
        profile.follower_count, profile.following_count]
    );
    const accountId = rows[0].id;

    // 90 days of historical metrics
    const series = mock.generateDailyMetrics(profile.follower_count, 90);
    for (const day of series) {
      await upsertDailyMetric(accountId, day);
    }

    // Sample posts
    const posts = mock.generatePosts(15, seedAccount.platform);
    for (const post of posts) {
      await db.query(
        `INSERT INTO posts (account_id, external_id, content, media_url, post_type, posted_at, likes, comments, shares, impressions, engagement_rate)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (account_id, external_id) DO NOTHING`,
        [accountId, post.external_id, post.content, post.media_url, post.post_type, post.posted_at,
          post.likes, post.comments, post.shares, post.impressions, post.engagement_rate]
      );
    }

    console.log(`  ✔ Seeded @${profile.username} (${seedAccount.platform}) — ${series.length} days of metrics, ${posts.length} posts`);
  }

  console.log('✅ Seed complete.');
  await db.pool.end();
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
