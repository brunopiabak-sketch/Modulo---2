const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: process.env.PGPORT || 5432,
  user: process.env.PGUSER || 'blog',
  password: process.env.PGPASSWORD || 'blog',
  database: process.env.PGDATABASE || 'blogdb',
});

module.exports = pool;
