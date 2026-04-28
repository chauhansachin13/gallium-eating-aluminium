import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'data', 'complaints.db');

// Ensure data directory exists
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(DB_PATH);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ─── Schema ───────────────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            TEXT PRIMARY KEY,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('student', 'admin')),
    room_number   TEXT,
    block         TEXT CHECK(block IN ('A','B') OR block IS NULL),
    floor         INTEGER CHECK(floor BETWEEN 0 AND 9 OR floor IS NULL),
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS complaints (
    id          TEXT PRIMARY KEY,
    student_name TEXT NOT NULL,
    room_number  TEXT NOT NULL,
    block        TEXT NOT NULL CHECK(block IN ('A', 'B')),
    floor        INTEGER NOT NULL CHECK(floor BETWEEN 0 AND 9),
    category     TEXT NOT NULL,
    priority     TEXT NOT NULL DEFAULT 'Medium'
                 CHECK(priority IN ('Low', 'Medium', 'High', 'Critical')),
    title        TEXT NOT NULL,
    description  TEXT NOT NULL,
    status       TEXT NOT NULL DEFAULT 'Pending'
                 CHECK(status IN ('Pending', 'In Progress', 'Resolved', 'Rejected')),
    admin_note   TEXT,
    photos       TEXT DEFAULT '[]',
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS status_history (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    complaint_id TEXT NOT NULL,
    old_status   TEXT,
    new_status   TEXT NOT NULL,
    note         TEXT,
    changed_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (complaint_id) REFERENCES complaints(id)
  );

  CREATE TRIGGER IF NOT EXISTS update_complaint_timestamp
    AFTER UPDATE ON complaints
    BEGIN
      UPDATE complaints SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;
`);

// ─── Migrations (safe, idempotent) ───────────────────────────────────────────
try {
  db.exec(`ALTER TABLE complaints ADD COLUMN is_anonymous INTEGER NOT NULL DEFAULT 0`);
} catch (_) { /* column already exists — ignore */ }
try {
  db.exec(`ALTER TABLE complaints ADD COLUMN user_id TEXT REFERENCES users(id)`);
} catch (_) { /* already exists */ }
try {
  db.exec(`ALTER TABLE complaints ADD COLUMN feedback_rating INTEGER CHECK(feedback_rating BETWEEN 1 AND 5 OR feedback_rating IS NULL)`);
} catch (_) { /* already exists */ }
try {
  db.exec(`ALTER TABLE complaints ADD COLUMN feedback_comment TEXT`);
} catch (_) { /* already exists */ }

export default db;
