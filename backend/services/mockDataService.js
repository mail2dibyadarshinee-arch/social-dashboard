/**
 * Generates realistic-looking social media data.
 * Used automatically whenever a platform API key is not configured,
 * so the dashboard is fully functional without any external credentials.
 */

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min, max, decimals = 2) {
  return Number((Math.random() * (max - min) + min).toFixed(decimals));
}

const SAMPLE_CAPTIONS = [
  'Behind the scenes of our latest launch 👀',
  'We asked, you answered — here are the results',
  'New week, new goals. What are you working on?',
  'Throwback to last month\'s event highlights',
  'Big news coming soon, stay tuned 🚀',
  'Five tips to boost your workflow this week',
  'Thank you for 10k! Could not have done it without you',
  'A quick look at what we shipped this sprint',
  'Customer spotlight: how they use our product',
  'Poll time: which feature should we build next?',
];

function generateAccountSeed(username, platform) {
  const baseFollowers = platform === 'instagram' ? randomInt(15000, 250000) : randomInt(8000, 180000);
  return {
    username,
    display_name: username
      .replace(/[_\.]/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase()),
    avatar_url: `https://i.pravatar.cc/150?u=${platform}-${username}`,
    external_id: `${platform}_${Math.random().toString(36).slice(2, 10)}`,
    follower_count: baseFollowers,
    following_count: randomInt(200, 2000),
  };
}

/**
 * Generates `days` worth of daily metrics ending today, with a gentle
 * upward trend plus daily noise so charts look plausible.
 */
function generateDailyMetrics(startFollowers, days = 90) {
  const metrics = [];
  let followers = Math.max(500, Math.round(startFollowers * 0.85));
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    const dailyGrowth = randomInt(-15, 120);
    followers = Math.max(0, followers + dailyGrowth);

    const impressions = randomInt(1000, 45000);
    const reach = Math.round(impressions * randomFloat(0.55, 0.85));
    const likes = Math.round(impressions * randomFloat(0.01, 0.06));
    const comments = Math.round(likes * randomFloat(0.02, 0.12));
    const shares = Math.round(likes * randomFloat(0.01, 0.08));
    const engagement = likes + comments + shares;
    const engagementRate = impressions > 0 ? Number(((engagement / impressions) * 100).toFixed(3)) : 0;

    metrics.push({
      date: date.toISOString().slice(0, 10),
      followers,
      following: randomInt(200, 2000),
      posts_count: randomInt(0, 3),
      impressions,
      reach,
      likes,
      comments,
      shares,
      profile_views: randomInt(50, 3000),
      engagement_rate: engagementRate,
    });
  }
  return metrics;
}

function generatePosts(count, platform) {
  const posts = [];
  const now = Date.now();
  for (let i = 0; i < count; i++) {
    const postedAt = new Date(now - randomInt(0, 60) * 86400000 - randomInt(0, 86400000));
    const impressions = randomInt(500, 60000);
    const likes = Math.round(impressions * randomFloat(0.02, 0.08));
    const comments = Math.round(likes * randomFloat(0.02, 0.15));
    const shares = Math.round(likes * randomFloat(0.01, 0.1));
    const engagementRate = impressions > 0 ? Number((((likes + comments + shares) / impressions) * 100).toFixed(3)) : 0;

    posts.push({
      external_id: `${platform}_post_${now}_${i}`,
      content: SAMPLE_CAPTIONS[randomInt(0, SAMPLE_CAPTIONS.length - 1)],
      media_url: `https://picsum.photos/seed/${platform}${i}/600/600`,
      post_type: platform === 'instagram'
        ? ['image', 'video', 'carousel'][randomInt(0, 2)]
        : ['text', 'image', 'video'][randomInt(0, 2)],
      posted_at: postedAt.toISOString(),
      likes,
      comments,
      shares,
      impressions,
      engagement_rate: engagementRate,
    });
  }
  return posts.sort((a, b) => new Date(b.posted_at) - new Date(a.posted_at));
}

module.exports = {
  generateAccountSeed,
  generateDailyMetrics,
  generatePosts,
};
