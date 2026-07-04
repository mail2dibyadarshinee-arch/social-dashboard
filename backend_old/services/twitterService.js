const mock = require('./mockDataService');

const BASE_URL = 'https://api.twitter.com/2';
const hasCredentials = () => Boolean(process.env.TWITTER_BEARER_TOKEN);

async function apiRequest(path) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      Authorization: `Bearer ${process.env.TWITTER_BEARER_TOKEN}`,
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Twitter API error ${res.status}: ${body}`);
  }
  return res.json();
}

/**
 * Fetches (or mocks) profile + follower info for a Twitter/X username.
 */
async function fetchProfile(username) {
  if (!hasCredentials()) {
    return { ...mock.generateAccountSeed(username, 'twitter'), source: 'mock' };
  }

  const data = await apiRequest(
    `/users/by/username/${encodeURIComponent(username)}?user.fields=public_metrics,profile_image_url,id,name`
  );
  const u = data.data;
  return {
    username,
    display_name: u.name,
    avatar_url: u.profile_image_url,
    external_id: u.id,
    follower_count: u.public_metrics.followers_count,
    following_count: u.public_metrics.following_count,
    source: 'live',
  };
}

/**
 * Fetches (or mocks) recent tweets with engagement metrics.
 */
async function fetchRecentPosts(externalUserId, username, limit = 20) {
  if (!hasCredentials()) {
    return mock.generatePosts(limit, 'twitter');
  }

  const data = await apiRequest(
    `/users/${externalUserId}/tweets?max_results=${Math.min(limit, 100)}&tweet.fields=public_metrics,created_at,attachments`
  );

  return (data.data || []).map((t) => {
    const m = t.public_metrics;
    const impressions = m.impression_count || 0;
    const engagement = m.like_count + m.reply_count + m.retweet_count;
    return {
      external_id: t.id,
      content: t.text,
      media_url: null,
      post_type: t.attachments ? 'image' : 'text',
      posted_at: t.created_at,
      likes: m.like_count,
      comments: m.reply_count,
      shares: m.retweet_count,
      impressions,
      engagement_rate: impressions > 0 ? Number(((engagement / impressions) * 100).toFixed(3)) : 0,
    };
  });
}

/**
 * Historical day-by-day metrics aren't available from the standard Twitter
 * API without Analytics access, so we always derive/backfill this series
 * from mock data unless a data warehouse integration is added.
 */
async function fetchDailyMetricsSeries(followerCount, days = 90) {
  return mock.generateDailyMetrics(followerCount, days);
}

module.exports = { fetchProfile, fetchRecentPosts, fetchDailyMetricsSeries, hasCredentials };
