import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, 'data');
mkdirSync(dataDir, { recursive: true });

const db = new Database(join(dataDir, 'otarie.db'));
db.pragma('journal_mode = DELETE');
db.pragma('busy_timeout = 5000');

db.exec(`
  CREATE TABLE IF NOT EXISTS quotes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    author TEXT,
    submitted_by_id TEXT NOT NULL,
    submitted_by_name TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

export function addQuote({ text, author = null, submittedById, submittedByName }) {
  const stmt = db.prepare(`
    INSERT INTO quotes (text, author, submitted_by_id, submitted_by_name)
    VALUES (@text, @author, @submittedById, @submittedByName)
  `);
  return stmt.run({ text, author, submittedById, submittedByName }).lastInsertRowid;
}

export function getById(id) {
  return db.prepare('SELECT * FROM quotes WHERE id = ?').get(id);
}

export function getAllQuotes() {
  return db.prepare('SELECT * FROM quotes ORDER BY id DESC').all();
}

export function getRandomQuote() {
  return db.prepare('SELECT * FROM quotes ORDER BY RANDOM() LIMIT 1').get();
}

export function countQuotes() {
  return db.prepare('SELECT COUNT(*) AS n FROM quotes').get().n;
}
