const mock = require('./mockDataService');

const BASE_URL = 'https://graph.facebook.com/v19.0';
const hasCredentials = () =>
  Boolean(process.env.INSTAGRAM_ACCESS_TOKEN && process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID);

async function apiRequest(path) {
  const sep = path.includes('?') ? '&' : '?';
  const res = await fetch(`${BASE_URL}${path}${sep}access_token=${process.env.INSTAGRAM_ACCESS_TOKEN}`);
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Instagram API error ${res.status}: ${body}`);
  }
  return res.json();
}

async function fetchProfile(username) {
  if (!hasCredentials()) {
    return { ...mock.generateAccountSeed(username, 'instagram'), source: 'mock' };
  }

  const id = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;
  const data = await apiRequest(`/${id}?fields=username,name,profile_picture_url,followers_count,follows_count`);
  return {
    username: data.username,
    display_name: data.name,
    avatar_url: data.profile_picture_url,
    external_id: id,
    follower_count: data.followers_count,
    following_count: data.follows_count,
    source: 'live',
  };
}

async function fetchRecentPosts(externalUserId, username, limit = 20) {
  if (!hasCredentials()) {
    return mock.generatePosts(limit, 'instagram');
  }

  const data = await apiRequest(
    `/${externalUserId}/media?fields=id,caption,media_type,media_url,permalink,timestamp,like_count,comments_count&limit=${limit}`
  );

  return (data.data || []).map((p) => ({
    external_id: p.id,
    content: p.caption || '',
    media_url: p.media_url,
    post_type: (p.media_type || 'image').toLowerCase(),
    posted_at: p.timestamp,
    likes: p.like_count || 0,
    comments: p.comments_count || 0,
    shares: 0,
    impressions: 0,
    engagement_rate: 0,
  }));
}

/**
 * Full historical daily insights require the Instagram Insights API with
 * elevated permissions; we backfill/derive this series from mock data
 * unless that integration is wired up.
 */
async function fetchDailyMetricsSeries(followerCount, days = 90) {
  return mock.generateDailyMetrics(followerCount, days);
}

module.exports = { fetchProfile, fetchRecentPosts, fetchDailyMetricsSeries, hasCredentials };
