const pool = require('../config/db');

async function findAll() {
  const { rows } = await pool.query(
    'SELECT * FROM posts ORDER BY created_at DESC'
  );
  return rows;
}

async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM posts WHERE id = $1', [id]);
  return rows[0] || null;
}

function escapeLike(term) {
  return term.replace(/[\\%_]/g, (char) => `\\${char}`);
}

async function search(term) {
  const { rows } = await pool.query(
    `SELECT * FROM posts
     WHERE unaccent(title) ILIKE unaccent($1) OR unaccent(content) ILIKE unaccent($1)
     ORDER BY created_at DESC`,
    [`%${escapeLike(String(term))}%`]
  );
  return rows;
}

async function create({ title, content, author }) {
  const { rows } = await pool.query(
    'INSERT INTO posts (title, content, author) VALUES ($1, $2, $3) RETURNING *',
    [title, content, author]
  );
  return rows[0];
}

async function update(id, { title, content, author }) {
  const { rows } = await pool.query(
    `UPDATE posts
     SET title = $1, content = $2, author = $3, updated_at = NOW()
     WHERE id = $4
     RETURNING *`,
    [title, content, author, id]
  );
  return rows[0] || null;
}

async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM posts WHERE id = $1', [id]);
  return rowCount > 0;
}

module.exports = { findAll, findById, search, create, update, remove };
