require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cron = require('node-cron');

const accountsRoutes = require('./routes/accounts');
const metricsRoutes = require('./routes/metrics');
const postsRoutes = require('./routes/posts');
const analyticsRoutes = require('./routes/analytics');
const authRoutes = require('./routes/auth');
const scheduledPostsRoutes = require('./routes/scheduledPosts');
const xquikRoutes = require('./routes/xquik');
const { syncAllAccounts } = require('./services/syncService');
const { publishDuePosts } = require('./services/schedulerService');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 300 });
app.use('/api', limiter);

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

app.use('/api/accounts', accountsRoutes);
app.use('/api/metrics', metricsRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/scheduled-posts', scheduledPostsRoutes);
app.use('/api/xquik', xquikRoutes);

// 404 handler
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Central error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`🚀 Social Dashboard API listening on port ${PORT}`);
});

// Periodic auto-sync of all tracked accounts from live platform APIs
if (process.env.SYNC_CRON) {
  cron.schedule(process.env.SYNC_CRON, async () => {
    console.log('⏱  Running scheduled account sync...');
    const results = await syncAllAccounts();
    console.log(`✅ Sync complete for ${results.length} account(s)`);
  });
}

// Check every minute for scheduled posts that are due to be published
cron.schedule('* * * * *', async () => {
  try {
    const count = await publishDuePosts();
    if (count > 0) console.log(`📤 Published ${count} scheduled post(s)`);
  } catch (err) {
    console.error('Scheduled post publish check failed:', err.message);
  }
});
