const db = require('../db');

function checkDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL not configured');
  }
}

exports.findByUsername = async (username) => {
  checkDb();
  const res = await db.query('SELECT * FROM users WHERE username = $1', [username]);
  return res.rows[0];
};

exports.create = async ({ username, password_hash }) => {
  const res = await db.query(
    'INSERT INTO users(username, password_hash) VALUES($1, $2) RETURNING *',
    [username, password_hash]
  );
  return res.rows[0];
};

