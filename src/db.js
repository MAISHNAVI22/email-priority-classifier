import { DatabaseSync } from "node:sqlite";

export const db = new DatabaseSync("emails.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS emails (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL DEFAULT 1,
    sender          TEXT NOT NULL,
    subject         TEXT NOT NULL,
    body            TEXT NOT NULL,
    received_at     TEXT NOT NULL,
    category        TEXT,
    priority        TEXT,
    deadline        TEXT,
    suggested_reply TEXT
  )
`);

export function getEmail(id) {
  return db.prepare("SELECT * FROM emails WHERE id = ?").get(id);
}

export function insertEmail({ user_id = 1, sender, subject, body, received_at }) {
  const result = db
    .prepare("INSERT INTO emails (user_id, sender, subject, body, received_at) VALUES (?, ?, ?, ?, ?)")
    .run(user_id, sender, subject, body, received_at || new Date().toISOString());
  return getEmail(result.lastInsertRowid);
}
