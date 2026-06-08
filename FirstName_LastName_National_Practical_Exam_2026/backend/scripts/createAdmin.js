require('dotenv').config();
require('dotenv').config();
const bcrypt = require('bcrypt');
const sqlite3 = require('sqlite3');
const { promisify } = require('util');
const path = require('path');
const DB_NAME = process.env.DB_NAME || 'SRMS';
const SQLITE_FILE = path.join(__dirname, '..', `${DB_NAME}.sqlite`);

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASS = process.env.DB_PASS || '';
const DB_NAME = process.env.DB_NAME || 'SRMS';
const username = process.argv[2] || 'admin';
const password = process.argv[3] || 'admin123';

async function createAdmin(){
  const db = new sqlite3.Database(SQLITE_FILE);
  const run = promisify(db.run.bind(db));
  const hashed = await bcrypt.hash(password, 10);
  await run('INSERT OR IGNORE INTO Users (UserName, Password) VALUES (?, ?)', [username, hashed]);
  db.close();
  console.log(`Admin user created or already exists: ${username}`);
}

createAdmin().catch(err => {
  console.error(err);
  process.exit(1);
});
