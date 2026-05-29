const express = require('express');
const router = express.Router();
const db = require('../database');

// Get all completed mudras
router.get('/completed', (req, res) => {
    db.all('SELECT mudraId FROM completed_mudras', [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ completedMudraIds: rows.map(r => r.mudraId) });
    });
});

// Record practice result
router.post('/record', (req, res) => {
    const { mudraId, accuracyScore, passed } = req.body;
    
    // Insert into history
    db.run(
        `INSERT INTO practice_history (mudraId, accuracyScore, passed) VALUES (?, ?, ?)`,
        [mudraId, accuracyScore, passed],
        function(err) {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: err.message });
            }
            
            // If passed, insert into completed (ignore if already exists)
            if (passed) {
                db.run(
                    `INSERT OR IGNORE INTO completed_mudras (mudraId) VALUES (?)`,
                    [mudraId],
                    (err2) => {
                        if (err2) console.error(err2);
                    }
                );
            }
            
            res.json({ success: true, id: this.lastID });
        }
    );
});

module.exports = router;
