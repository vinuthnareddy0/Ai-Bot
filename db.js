import sqlite3 from "sqlite3";
sqlite3.verbose();

const db = new sqlite3.Database("./chat.db");

db.run(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sessionId TEXT,
    role TEXT,
    content TEXT
  )
`);

export default db;
