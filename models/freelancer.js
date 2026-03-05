const crypto = require('crypto');

const Freelancer = {
    create(db, { name, email, specialty, hourly_rate }) {
        const id = crypto.randomUUID();
        const created_at = new Date().toISOString();
        db.prepare(
            'INSERT INTO freelancers (id, name, email, specialty, hourly_rate, created_at) VALUES (?, ?, ?, ?, ?, ?)'
        ).run(id, name, email, specialty, hourly_rate, created_at);
        return db.prepare('SELECT * FROM freelancers WHERE id = ?').get(id);
    },

    getAll(db) {
        return db.prepare('SELECT * FROM freelancers ORDER BY name').all();
    },

    getById(db, id) {
        return db.prepare('SELECT * FROM freelancers WHERE id = ?').get(id);
    },

    getTotals(db, id) {
        const total_invoiced = db.prepare(
            "SELECT COALESCE(SUM(amount), 0) as total FROM invoices WHERE freelancer_id = ? AND status != 'rejected'"
        ).get(id).total;

        const total_paid = db.prepare(
            "SELECT COALESCE(SUM(amount), 0) as total FROM invoices WHERE freelancer_id = ? AND status = 'paid'"
        ).get(id).total;

        const total_outstanding = db.prepare(
            "SELECT COALESCE(SUM(amount), 0) as total FROM invoices WHERE freelancer_id = ? AND status IN ('approved', 'submitted')"
        ).get(id).total;

        return { total_invoiced, total_paid, total_outstanding };
    }
};

module.exports = Freelancer;
