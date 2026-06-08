const db = require('./db');

async function initDb(){
  await db.init();
  console.log('Database initialized.');
}

module.exports = initDb;
