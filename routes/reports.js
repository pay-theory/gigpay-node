const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
    const db = req.app.locals.db;

    const byFreelancer = db.prepare(`
        SELECT f.name, SUM(i.amount) as total_paid, COUNT(*) as invoice_count
        FROM invoices i
        JOIN freelancers f ON i.freelancer_id = f.id
        WHERE i.status = 'paid'
        GROUP BY f.id
        ORDER BY f.name
    `).all();

    const byProject = db.prepare(`
        SELECT p.name, p.client_name, SUM(i.amount) as total_paid, COUNT(*) as invoice_count
        FROM invoices i
        JOIN projects p ON i.project_id = p.id
        WHERE i.status = 'paid'
        GROUP BY p.id
        ORDER BY p.name
    `).all();

    const byMonth = db.prepare(`
        SELECT strftime('%Y-%m', i.paid_at) as month, SUM(i.amount) as total_paid, COUNT(*) as invoice_count
        FROM invoices i
        WHERE i.status = 'paid' AND i.paid_at IS NOT NULL
        GROUP BY month
        ORDER BY month DESC
    `).all();

    res.render('reports', { byFreelancer, byProject, byMonth });
});

module.exports = router;
