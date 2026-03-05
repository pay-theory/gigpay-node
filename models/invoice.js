const crypto = require('crypto');

const validTransitions = {
    'draft': ['submitted'],
    'submitted': ['approved', 'rejected'],
    'approved': ['paid'],
    'paid': [],
    'rejected': []
};

const Invoice = {
    create(db, { freelancer_id, project_id, description, hours, rate }) {
        const amount = hours * rate;
        const invoice_number = Invoice.getNextInvoiceNumber(db);
        const id = crypto.randomUUID();
        const created_at = new Date().toISOString();

        db.prepare(
            `INSERT INTO invoices (id, invoice_number, freelancer_id, project_id, description, hours, rate, amount, status, submitted_at, paid_at, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', NULL, NULL, ?)`
        ).run(id, invoice_number, freelancer_id, project_id, description, hours, rate, amount, created_at);

        return db.prepare('SELECT * FROM invoices WHERE id = ?').get(id);
    },

    getAll(db, filters = {}) {
        let sql = `
            SELECT i.*, f.name as freelancer_name, p.name as project_name
            FROM invoices i
            JOIN freelancers f ON i.freelancer_id = f.id
            JOIN projects p ON i.project_id = p.id
        `;
        const conditions = [];
        const params = [];

        if (filters.status) {
            conditions.push('i.status = ?');
            params.push(filters.status);
        }
        if (filters.freelancer_id) {
            conditions.push('i.freelancer_id = ?');
            params.push(filters.freelancer_id);
        }
        if (filters.project_id) {
            conditions.push('i.project_id = ?');
            params.push(filters.project_id);
        }

        if (conditions.length > 0) {
            sql += ' WHERE ' + conditions.join(' AND ');
        }

        sql += ' ORDER BY i.created_at DESC';

        return db.prepare(sql).all(...params);
    },

    getById(db, id) {
        return db.prepare(`
            SELECT i.*, f.name as freelancer_name, p.name as project_name, p.client_name
            FROM invoices i
            JOIN freelancers f ON i.freelancer_id = f.id
            JOIN projects p ON i.project_id = p.id
            WHERE i.id = ?
        `).get(id);
    },

    transition(db, id, targetStatus) {
        const invoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get(id);
        if (!invoice) {
            throw new Error('Invoice not found');
        }

        const allowed = validTransitions[invoice.status];
        if (!allowed || !allowed.includes(targetStatus)) {
            throw new Error('Invalid status transition');
        }

        let sql = 'UPDATE invoices SET status = ?';
        const params = [targetStatus];

        if (targetStatus === 'submitted') {
            sql += ', submitted_at = ?';
            params.push(new Date().toISOString());
        }
        if (targetStatus === 'paid') {
            sql += ', paid_at = ?';
            params.push(new Date().toISOString());
        }

        sql += ' WHERE id = ?';
        params.push(id);

        db.prepare(sql).run(...params);
        return db.prepare('SELECT * FROM invoices WHERE id = ?').get(id);
    },

    getNextInvoiceNumber(db) {
        const currentYear = new Date().getFullYear();
        const row = db.prepare(
            'SELECT invoice_number FROM invoices ORDER BY invoice_number DESC LIMIT 1'
        ).get();

        if (!row) {
            return `INV-${currentYear}-001`;
        }

        // Parse the numeric suffix from the last invoice number
        const parts = row.invoice_number.split('-');
        const lastNum = parseInt(parts[parts.length - 1], 10);
        const next = lastNum + 1;
        return `INV-${currentYear}-${String(next).padStart(3, '0')}`;
    }
};

module.exports = Invoice;
