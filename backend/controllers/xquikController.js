const db = require('../config/db');

const MAX_IMPORT_POSTS = 500;

function firstValue(row, keys) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return undefined;
  for (const key of keys) {
    const value = row[key];
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return undefined;
}

function numberValue(row, keys) {
  const value = firstValue(row, keys);
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : 0;
}

function parsePostedAt(row) {
  const value = firstValue(row, ['created_at', 'createdAt', 'timestamp', 'posted_at', 'published_at']);
  const date = value ? new Date(value) : new Date();
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

function normalizePost(row, index, username) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return null;

  const content = firstValue(row, [
    'text',
    'content',
    'full_text',
    'tweetText',
    'reply_text',
    'replyText',
    'caption',
  ]);
  if (!content || String(content).trim().length === 0) return null;

  const likes = numberValue(row, ['likes', 'like_count', 'favorite_count']);
  const comments = numberValue(row, ['comments', 'reply_count', 'replies']);
  const shares = numberValue(row, ['shares', 'retweet_count', 'retweets', 'quote_count']);
  const impressions = numberValue(row, ['impressions', 'impression_count', 'views']);
  const engagementRate = impressions > 0 ? ((likes + comments + shares) / impressions) * 100 : 0;
  const postedAt = parsePostedAt(row);

  return {
    externalId: String(firstValue(row, ['id', 'tweet_id', 'tweetId', 'post_id']) || `${username}-${index}`),
    content: String(content).trim(),
    mediaUrl: String(firstValue(row, ['media_url', 'image_url', 'imageUrl']) || ''),
    postedAt,
    likes,
    comments,
    shares,
    impressions,
    engagementRate: Number(engagementRate.toFixed(3)),
  };
}

async function ensureXquikAccount(client, username, displayName, followerCount) {
  const { rows: platformRows } = await client.query(
    `INSERT INTO platforms (name, display_name, color)
     VALUES ('xquik', 'Xquik Import', '#111827')
     ON CONFLICT (name) DO UPDATE SET display_name = EXCLUDED.display_name
     RETURNING id`
  );

  const platformId = platformRows[0].id;
  const { rows } = await client.query(
    `INSERT INTO accounts (platform_id, username, display_name, follower_count, following_count, last_synced_at)
     VALUES ($1, $2, $3, $4, 0, NOW())
     ON CONFLICT (platform_id, username) DO UPDATE SET
       is_active = TRUE,
       display_name = EXCLUDED.display_name,
       follower_count = GREATEST(accounts.follower_count, EXCLUDED.follower_count),
       last_synced_at = NOW()
     RETURNING *`,
    [platformId, username, displayName || username, followerCount]
  );
  return rows[0];
}

function groupDailyMetrics(posts, followerCount) {
  const days = new Map();
  for (const post of posts) {
    const day = post.postedAt.toISOString().slice(0, 10);
    const current = days.get(day) || {
      date: day,
      postsCount: 0,
      impressions: 0,
      likes: 0,
      comments: 0,
      shares: 0,
    };
    current.postsCount += 1;
    current.impressions += post.impressions;
    current.likes += post.likes;
    current.comments += post.comments;
    current.shares += post.shares;
    days.set(day, current);
  }

  return Array.from(days.values()).map((day) => {
    const engagements = day.likes + day.comments + day.shares;
    const engagementRate = day.impressions > 0 ? (engagements / day.impressions) * 100 : 0;
    return { ...day, followers: followerCount, engagementRate: Number(engagementRate.toFixed(3)) };
  });
}

async function importXquikPosts(req, res, next) {
  const payload = req.body || {};
  const username = String(payload.username || payload.handle || '').replace(/^@/, '').trim();
  const posts = Array.isArray(payload.posts) ? payload.posts : [];

  if (!username) {
    return res.status(400).json({ success: false, error: 'username is required' });
  }
  if (posts.length === 0) {
    return res.status(400).json({ success: false, error: 'posts must be a non-empty array' });
  }
  if (posts.length > MAX_IMPORT_POSTS) {
    return res.status(413).json({
      success: false,
      error: `Xquik imports accept up to ${MAX_IMPORT_POSTS} posts`,
      received_count: posts.length,
      row_limit: MAX_IMPORT_POSTS,
    });
  }

  const normalized = posts.map((post, index) => normalizePost(post, index, username)).filter(Boolean);
  if (normalized.length === 0) {
    return res.status(400).json({ success: false, error: 'no importable posts found' });
  }

  const followerCount = Math.max(...posts.map((post) => numberValue(post, [
    'author_followers_count',
    'followers',
    'follower_count',
  ])), 0);
  const client = await db.getClient();

  try {
    await client.query('BEGIN');
    const account = await ensureXquikAccount(client, username, payload.display_name, followerCount);

    for (const post of normalized) {
      await client.query(
        `INSERT INTO posts (account_id, external_id, content, media_url, post_type, posted_at, likes, comments, shares, impressions, engagement_rate)
         VALUES ($1, $2, $3, $4, 'text', $5, $6, $7, $8, $9, $10)
         ON CONFLICT (account_id, external_id) DO UPDATE SET
           content = EXCLUDED.content,
           media_url = EXCLUDED.media_url,
           posted_at = EXCLUDED.posted_at,
           likes = EXCLUDED.likes,
           comments = EXCLUDED.comments,
           shares = EXCLUDED.shares,
           impressions = EXCLUDED.impressions,
           engagement_rate = EXCLUDED.engagement_rate`,
        [
          account.id,
          post.externalId,
          post.content,
          post.mediaUrl,
          post.postedAt,
          post.likes,
          post.comments,
          post.shares,
          post.impressions,
          post.engagementRate,
        ]
      );
    }

    const dailyMetrics = groupDailyMetrics(normalized, followerCount);
    for (const day of dailyMetrics) {
      await client.query(
        `INSERT INTO metrics_daily (account_id, date, followers, posts_count, impressions, likes, comments, shares, engagement_rate)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (account_id, date) DO UPDATE SET
           followers = GREATEST(metrics_daily.followers, EXCLUDED.followers),
           posts_count = EXCLUDED.posts_count,
           impressions = EXCLUDED.impressions,
           likes = EXCLUDED.likes,
           comments = EXCLUDED.comments,
           shares = EXCLUDED.shares,
           engagement_rate = EXCLUDED.engagement_rate`,
        [
          account.id,
          day.date,
          day.followers,
          day.postsCount,
          day.impressions,
          day.likes,
          day.comments,
          day.shares,
          day.engagementRate,
        ]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({
      success: true,
      account_id: account.id,
      imported_count: normalized.length,
      skipped_count: posts.length - normalized.length,
      row_limit: MAX_IMPORT_POSTS,
      days_updated: dailyMetrics.length,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
}

module.exports = { importXquikPosts, normalizePost };
