const fs = require('fs');
const path = require('path');

function seedDb(db) {
    // Freelancers
    const insertFreelancer = db.prepare(`INSERT INTO freelancers (id, name, email, specialty, hourly_rate, created_at) VALUES (?, ?, ?, ?, ?, ?)`);
    insertFreelancer.run('f1a00000-0000-0000-0000-000000000001', 'Tom Bradley', 'tom.bradley@email.com', 'design', 85, '2025-01-15T10:00:00.000Z');
    insertFreelancer.run('f1a00000-0000-0000-0000-000000000002', 'Anya Petrov', 'anya.petrov@email.com', 'development', 120, '2025-01-15T10:00:00.000Z');
    insertFreelancer.run('f1a00000-0000-0000-0000-000000000003', 'Jordan Miles', 'jordan.miles@email.com', 'copywriting', 65, '2025-02-01T10:00:00.000Z');

    // Projects
    const insertProject = db.prepare(`INSERT INTO projects (id, name, client_name, status, created_at) VALUES (?, ?, ?, ?, ?)`);
    insertProject.run('p2b00000-0000-0000-0000-000000000001', 'Brand Refresh', 'Northwind Traders', 'active', '2025-01-20T10:00:00.000Z');
    insertProject.run('p2b00000-0000-0000-0000-000000000002', 'Mobile App v2', 'Contoso Ltd', 'active', '2025-02-01T10:00:00.000Z');
    insertProject.run('p2b00000-0000-0000-0000-000000000003', 'Q1 Blog Series', 'Northwind Traders', 'completed', '2025-01-10T10:00:00.000Z');
    insertProject.run('p2b00000-0000-0000-0000-000000000004', 'Internal Tools', 'Bright Pixel (internal)', 'on_hold', '2025-03-01T10:00:00.000Z');

    // Invoices (12 total)
    const insertInvoice = db.prepare(`INSERT INTO invoices (id, invoice_number, freelancer_id, project_id, description, hours, rate, amount, status, submitted_at, paid_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

    insertInvoice.run('inv-0001', 'INV-2025-001', 'f1a00000-0000-0000-0000-000000000001', 'p2b00000-0000-0000-0000-000000000001',
        'Logo redesign and brand guidelines', 40, 85, 3400.00, 'paid', '2025-11-01T10:00:00Z', '2025-11-15T10:00:00Z', '2025-10-28T10:00:00Z');

    insertInvoice.run('inv-0002', 'INV-2025-002', 'f1a00000-0000-0000-0000-000000000002', 'p2b00000-0000-0000-0000-000000000002',
        'React Native navigation overhaul', 60, 120, 7200.00, 'paid', '2025-11-05T10:00:00Z', '2025-11-20T10:00:00Z', '2025-11-01T10:00:00Z');

    insertInvoice.run('inv-0003', 'INV-2025-003', 'f1a00000-0000-0000-0000-000000000003', 'p2b00000-0000-0000-0000-000000000003',
        '5 blog posts for Q1 campaign', 20, 65, 1300.00, 'paid', '2025-12-01T10:00:00Z', '2025-12-10T10:00:00Z', '2025-11-28T10:00:00Z');

    insertInvoice.run('inv-0004', 'INV-2025-004', 'f1a00000-0000-0000-0000-000000000001', 'p2b00000-0000-0000-0000-000000000001',
        'Social media templates', 35, 85, 2975.00, 'paid', '2025-12-05T10:00:00Z', '2026-01-05T10:00:00Z', '2025-12-01T10:00:00Z');

    insertInvoice.run('inv-0005', 'INV-2025-005', 'f1a00000-0000-0000-0000-000000000002', 'p2b00000-0000-0000-0000-000000000002',
        'Payment flow integration', 45, 120, 5400.00, 'approved', '2026-01-15T10:00:00Z', null, '2026-01-10T10:00:00Z');

    insertInvoice.run('inv-0006', 'INV-2025-006', 'f1a00000-0000-0000-0000-000000000003', 'p2b00000-0000-0000-0000-000000000003',
        'Email newsletter copy', 15, 65, 975.00, 'approved', '2026-01-20T10:00:00Z', null, '2026-01-18T10:00:00Z');

    insertInvoice.run('inv-0007', 'INV-2025-007', 'f1a00000-0000-0000-0000-000000000001', 'p2b00000-0000-0000-0000-000000000004',
        'Admin dashboard wireframes', 12, 85, 1020.00, 'submitted', '2026-02-20T10:00:00Z', null, '2026-02-18T10:00:00Z');

    insertInvoice.run('inv-0008', 'INV-2025-008', 'f1a00000-0000-0000-0000-000000000002', 'p2b00000-0000-0000-0000-000000000004',
        'API endpoint development', 20, 120, 2400.00, 'submitted', '2026-02-22T10:00:00Z', null, '2026-02-20T10:00:00Z');

    insertInvoice.run('inv-0009', 'INV-2025-009', 'f1a00000-0000-0000-0000-000000000003', 'p2b00000-0000-0000-0000-000000000001',
        'Brand voice guidelines doc', 8, 65, 520.00, 'submitted', '2026-02-25T10:00:00Z', null, '2026-02-23T10:00:00Z');

    insertInvoice.run('inv-0010', 'INV-2025-010', 'f1a00000-0000-0000-0000-000000000001', 'p2b00000-0000-0000-0000-000000000002',
        'App icon and splash screen', 25, 85, 2125.00, 'draft', null, null, '2026-03-01T10:00:00Z');

    insertInvoice.run('inv-0011', 'INV-2025-011', 'f1a00000-0000-0000-0000-000000000002', 'p2b00000-0000-0000-0000-000000000001',
        'Interactive style guide', 10, 120, 1200.00, 'draft', null, null, '2026-03-02T10:00:00Z');

    insertInvoice.run('inv-0012', 'INV-2025-012', 'f1a00000-0000-0000-0000-000000000003', 'p2b00000-0000-0000-0000-000000000002',
        'In-app copy and microcopy', 30, 65, 1950.00, 'rejected', '2026-02-10T10:00:00Z', null, '2026-02-08T10:00:00Z');

    const freelancerCount = db.prepare('SELECT COUNT(*) as c FROM freelancers').get().c;
    const projectCount = db.prepare('SELECT COUNT(*) as c FROM projects').get().c;
    const invoiceCount = db.prepare('SELECT COUNT(*) as c FROM invoices').get().c;

    console.log(`Seeded: ${freelancerCount} freelancers, ${projectCount} projects, ${invoiceCount} invoices`);
}

module.exports = { seedDb };

// Run standalone: node seed.js
if (require.main === module) {
    const { createDb } = require('./db');

    const dataDir = path.join(__dirname, 'data');
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

    const dbPath = path.join(dataDir, 'gigpay.db');
    if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);

    const db = createDb(dbPath);
    seedDb(db);
    db.close();
}
