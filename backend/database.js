const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'hastaakshar.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        
        // Initialize tables
        db.run(`CREATE TABLE IF NOT EXISTS completed_mudras (
            mudraId TEXT PRIMARY KEY,
            dateCompleted DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS practice_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            mudraId TEXT NOT NULL,
            accuracyScore REAL NOT NULL,
            passed BOOLEAN NOT NULL,
            date DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
    }
});

module.exports = db;
