require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('./db');

async function runSqlFile(fileName, successMessage) {
  const sql = fs.readFileSync(path.join(__dirname, '..', '..', 'db', fileName), 'utf8');
  try {
    await pool.query(sql);
    console.log(successMessage);
  } finally {
    await pool.end();
  }
}

function runCli(fileName, successMessage) {
  runSqlFile(fileName, successMessage).catch((err) => {
    console.error(`Failed to apply ${fileName}:`, err);
    process.exit(1);
  });
}

module.exports = { runSqlFile, runCli };
