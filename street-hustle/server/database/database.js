const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const { seed } = require('./seeds');

function initDatabase() {
  const dbPath = path.resolve(process.cwd(), process.env.DB_PATH || './database/game.db');
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new Database(dbPath);

  const schemaPath = path.resolve(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);

  seed(db);
  return db;
}

const db = initDatabase();

module.exports = { db };
