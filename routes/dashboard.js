const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
    const db = req.app.locals.db;

    const totalInvoices = db.prepare('SELECT COUNT(*) as count FROM invoices').get().count;

    const totalPaid = db.prepare(
        "SELECT COALESCE(SUM(amount), 0) as total FROM invoices WHERE status = 'paid'"
    ).get().total;

    const pendingApproval = db.prepare(
        "SELECT COALESCE(SUM(amount), 0) as total FROM invoices WHERE status IN ('submitted', 'approved')"
    ).get().total;

    // Get freelancers with outstanding amounts
    const freelancers = db.prepare(`
        SELECT f.id, f.name, f.specialty,
            COALESCE(SUM(CASE WHEN i.status IN ('approved', 'submitted') THEN i.amount ELSE 0 END), 0) as total_owed
        FROM freelancers f
        LEFT JOIN invoices i ON f.id = i.freelancer_id
        GROUP BY f.id
        ORDER BY f.name
    `).all();

    res.render('dashboard', {
        totalInvoices,
        totalPaid,
        pendingApproval,
        outstanding: pendingApproval,
        freelancers
    });
});

module.exports = router;
