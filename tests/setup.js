const { createDb } = require('../db');
const { createApp } = require('../server');

function createTestApp() {
    const db = createDb(':memory:');
    const app = createApp(db);
    return { app, db };
}

function seedTestData(db) {
    // Freelancers
    const freelancerIds = {
        tom: 'f1a00000-0000-0000-0000-000000000001',
        anya: 'f1a00000-0000-0000-0000-000000000002',
        jordan: 'f1a00000-0000-0000-0000-000000000003'
    };

    db.prepare('INSERT INTO freelancers (id, name, email, specialty, hourly_rate, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .run(freelancerIds.tom, 'Tom Bradley', 'tom.bradley@email.com', 'design', 85, '2025-01-15T10:00:00.000Z');
    db.prepare('INSERT INTO freelancers (id, name, email, specialty, hourly_rate, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .run(freelancerIds.anya, 'Anya Petrov', 'anya.petrov@email.com', 'development', 120, '2025-01-15T10:00:00.000Z');
    db.prepare('INSERT INTO freelancers (id, name, email, specialty, hourly_rate, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .run(freelancerIds.jordan, 'Jordan Miles', 'jordan.miles@email.com', 'copywriting', 65, '2025-02-01T10:00:00.000Z');

    // Projects
    const projectIds = {
        brandRefresh: 'p2b00000-0000-0000-0000-000000000001',
        mobileApp: 'p2b00000-0000-0000-0000-000000000002',
        blogSeries: 'p2b00000-0000-0000-0000-000000000003',
        internalTools: 'p2b00000-0000-0000-0000-000000000004'
    };

    db.prepare('INSERT INTO projects (id, name, client_name, status, created_at) VALUES (?, ?, ?, ?, ?)')
        .run(projectIds.brandRefresh, 'Brand Refresh', 'Northwind Traders', 'active', '2025-01-20T10:00:00.000Z');
    db.prepare('INSERT INTO projects (id, name, client_name, status, created_at) VALUES (?, ?, ?, ?, ?)')
        .run(projectIds.mobileApp, 'Mobile App v2', 'Contoso Ltd', 'active', '2025-02-01T10:00:00.000Z');
    db.prepare('INSERT INTO projects (id, name, client_name, status, created_at) VALUES (?, ?, ?, ?, ?)')
        .run(projectIds.blogSeries, 'Q1 Blog Series', 'Northwind Traders', 'completed', '2025-01-10T10:00:00.000Z');
    db.prepare('INSERT INTO projects (id, name, client_name, status, created_at) VALUES (?, ?, ?, ?, ?)')
        .run(projectIds.internalTools, 'Internal Tools', 'Bright Pixel (internal)', 'on_hold', '2025-03-01T10:00:00.000Z');

    // Invoices
    const invoiceIds = [
        'inv-0001', 'inv-0002', 'inv-0003', 'inv-0004', 'inv-0005', 'inv-0006',
        'inv-0007', 'inv-0008', 'inv-0009', 'inv-0010', 'inv-0011', 'inv-0012'
    ];

    const insertInvoice = db.prepare('INSERT INTO invoices (id, invoice_number, freelancer_id, project_id, description, hours, rate, amount, status, submitted_at, paid_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');

    insertInvoice.run('inv-0001', 'INV-2025-001', freelancerIds.tom, projectIds.brandRefresh,
        'Logo redesign and brand guidelines', 40, 85, 3400.00, 'paid', '2025-11-01T10:00:00Z', '2025-11-15T10:00:00Z', '2025-10-28T10:00:00Z');

    insertInvoice.run('inv-0002', 'INV-2025-002', freelancerIds.anya, projectIds.mobileApp,
        'React Native navigation overhaul', 60, 120, 7200.00, 'paid', '2025-11-05T10:00:00Z', '2025-11-20T10:00:00Z', '2025-11-01T10:00:00Z');

    insertInvoice.run('inv-0003', 'INV-2025-003', freelancerIds.jordan, projectIds.blogSeries,
        '5 blog posts for Q1 campaign', 20, 65, 1300.00, 'paid', '2025-12-01T10:00:00Z', '2025-12-10T10:00:00Z', '2025-11-28T10:00:00Z');

    insertInvoice.run('inv-0004', 'INV-2025-004', freelancerIds.tom, projectIds.brandRefresh,
        'Social media templates', 35, 85, 2975.00, 'paid', '2025-12-05T10:00:00Z', '2026-01-05T10:00:00Z', '2025-12-01T10:00:00Z');

    insertInvoice.run('inv-0005', 'INV-2025-005', freelancerIds.anya, projectIds.mobileApp,
        'Payment flow integration', 45, 120, 5400.00, 'approved', '2026-01-15T10:00:00Z', null, '2026-01-10T10:00:00Z');

    insertInvoice.run('inv-0006', 'INV-2025-006', freelancerIds.jordan, projectIds.blogSeries,
        'Email newsletter copy', 15, 65, 975.00, 'approved', '2026-01-20T10:00:00Z', null, '2026-01-18T10:00:00Z');

    insertInvoice.run('inv-0007', 'INV-2025-007', freelancerIds.tom, projectIds.internalTools,
        'Admin dashboard wireframes', 12, 85, 1020.00, 'submitted', '2026-02-20T10:00:00Z', null, '2026-02-18T10:00:00Z');

    insertInvoice.run('inv-0008', 'INV-2025-008', freelancerIds.anya, projectIds.internalTools,
        'API endpoint development', 20, 120, 2400.00, 'submitted', '2026-02-22T10:00:00Z', null, '2026-02-20T10:00:00Z');

    insertInvoice.run('inv-0009', 'INV-2025-009', freelancerIds.jordan, projectIds.brandRefresh,
        'Brand voice guidelines doc', 8, 65, 520.00, 'submitted', '2026-02-25T10:00:00Z', null, '2026-02-23T10:00:00Z');

    insertInvoice.run('inv-0010', 'INV-2025-010', freelancerIds.tom, projectIds.mobileApp,
        'App icon and splash screen', 25, 85, 2125.00, 'draft', null, null, '2026-03-01T10:00:00Z');

    insertInvoice.run('inv-0011', 'INV-2025-011', freelancerIds.anya, projectIds.brandRefresh,
        'Interactive style guide', 10, 120, 1200.00, 'draft', null, null, '2026-03-02T10:00:00Z');

    insertInvoice.run('inv-0012', 'INV-2025-012', freelancerIds.jordan, projectIds.mobileApp,
        'In-app copy and microcopy', 30, 65, 1950.00, 'rejected', '2026-02-10T10:00:00Z', null, '2026-02-08T10:00:00Z');

    return { freelancerIds, projectIds, invoiceIds };
}

function closeTestApp(db) {
    db.close();
}

module.exports = { createTestApp, seedTestData, closeTestApp };
