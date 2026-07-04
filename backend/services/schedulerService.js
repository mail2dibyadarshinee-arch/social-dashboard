const db = require('../config/db');

// Simulates publishing: any scheduled post whose time has arrived gets marked
// as posted. If real platform credentials are configured, this is also the
// place a real publish call would be made before marking it posted.
async function publishDuePosts() {
  const { rows: due } = await db.query(
    `SELECT * FROM scheduled_posts WHERE status = 'scheduled' AND scheduled_for <= NOW()`
  );

  for (const post of due) {
    try {
      // Real publishing to Twitter/Instagram would happen here using the
      // account's platform adapter once live API credentials are present.
      await db.query(
        `UPDATE scheduled_posts SET status = 'posted', posted_at = NOW() WHERE id = $1`,
        [post.id]
      );
    } catch (err) {
      await db.query(
        `UPDATE scheduled_posts SET status = 'failed' WHERE id = $1`,
        [post.id]
      );
    }
  }

  return due.length;
}

module.exports = { publishDuePosts };
