const Database = require('better-sqlite3');

function createDb(filepath) {
    const db = new Database(filepath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');

    db.exec(`
        CREATE TABLE IF NOT EXISTS freelancers (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            specialty TEXT NOT NULL,
            hourly_rate REAL NOT NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS projects (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            client_name TEXT NOT NULL,
            status TEXT NOT NULL CHECK(status IN ('active', 'completed', 'on_hold')),
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS invoices (
            id TEXT PRIMARY KEY,
            invoice_number TEXT NOT NULL UNIQUE,
            freelancer_id TEXT NOT NULL REFERENCES freelancers(id),
            project_id TEXT NOT NULL REFERENCES projects(id),
            description TEXT NOT NULL,
            hours REAL NOT NULL CHECK(hours > 0),
            rate REAL NOT NULL CHECK(rate > 0),
            amount REAL NOT NULL,
            status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'submitted', 'approved', 'paid', 'rejected')),
            submitted_at TEXT,
            paid_at TEXT,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
    `);

    return db;
}

module.exports = { createDb };
