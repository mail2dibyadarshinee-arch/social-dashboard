const db = require('../config/db');

async function listScheduledPosts(req, res, next) {
  try {
    const { rows } = await db.query(
      `SELECT sp.*, a.username, a.avatar_url, p.name AS platform, p.color AS platform_color
       FROM scheduled_posts sp
       JOIN accounts a ON a.id = sp.account_id
       JOIN platforms p ON p.id = a.platform_id
       WHERE sp.user_id = $1
       ORDER BY sp.scheduled_for ASC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function createScheduledPost(req, res, next) {
  try {
    const { account_id, content, media_url, scheduled_for } = req.body;

    if (!account_id || !content || !content.trim() || !scheduled_for) {
      return res.status(400).json({ error: 'account_id, content, and scheduled_for are required' });
    }

    const when = new Date(scheduled_for);
    if (Number.isNaN(when.getTime())) {
      return res.status(400).json({ error: 'scheduled_for must be a valid date/time' });
    }
    if (when.getTime() < Date.now() - 60000) {
      return res.status(400).json({ error: 'scheduled_for must be in the future' });
    }

    const accountCheck = await db.query('SELECT id FROM accounts WHERE id = $1 AND is_active = TRUE', [account_id]);
    if (!accountCheck.rows.length) {
      return res.status(404).json({ error: 'Account not found' });
    }

    const { rows } = await db.query(
      `INSERT INTO scheduled_posts (user_id, account_id, content, media_url, scheduled_for)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [req.user.id, account_id, content.trim(), media_url || null, when.toISOString()]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function cancelScheduledPost(req, res, next) {
  try {
    const { rows } = await db.query(
      `UPDATE scheduled_posts SET status = 'canceled'
       WHERE id = $1 AND user_id = $2 AND status = 'scheduled'
       RETURNING *`,
      [req.params.id, req.user.id]
    );
    if (!rows.length) {
      return res.status(404).json({ error: 'Scheduled post not found or already processed' });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

module.exports = { listScheduledPosts, createScheduledPost, cancelScheduledPost };
