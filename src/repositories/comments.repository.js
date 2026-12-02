const pool = require('../config/db');

async function findByPostId(postId) {
  const { rows } = await pool.query(
    'SELECT * FROM comments WHERE post_id = $1 ORDER BY created_at ASC, id ASC',
    [postId]
  );
  return rows;
}

async function create(postId, { author, content }) {
  const { rows } = await pool.query(
    'INSERT INTO comments (post_id, author, content) VALUES ($1, $2, $3) RETURNING *',
    [postId, author, content]
  );
  return rows[0];
}

async function remove(postId, commentId) {
  const { rowCount } = await pool.query(
    'DELETE FROM comments WHERE id = $1 AND post_id = $2',
    [commentId, postId]
  );
  return rowCount > 0;
}

module.exports = { findByPostId, create, remove };
