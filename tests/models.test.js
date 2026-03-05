const { createTestApp, seedTestData, closeTestApp } = require('./setup');
const Freelancer = require('../models/freelancer');
const Project = require('../models/project');
const Invoice = require('../models/invoice');

describe('Models', () => {
    let app, db, seed;

    beforeAll(() => {
        ({ app, db } = createTestApp());
        seed = seedTestData(db);
    });

    afterAll(() => {
        closeTestApp(db);
    });

    // M-01
    test('creates a freelancer', () => {
        const f = Freelancer.create(db, {
            name: 'Test Dev',
            email: 'test@email.com',
            specialty: 'development',
            hourly_rate: 100
        });
        expect(f).toBeDefined();
        expect(f.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
        expect(f.name).toBe('Test Dev');
    });

    // M-02
    test('creates a project', () => {
        const p = Project.create(db, {
            name: 'Test Project',
            client_name: 'Acme',
            status: 'active'
        });
        expect(p).toBeDefined();
        expect(p.id).toMatch(/^[0-9a-f]{8}-/);
        expect(p.name).toBe('Test Project');
    });

    // M-03
    test('creates an invoice', () => {
        const inv = Invoice.create(db, {
            freelancer_id: seed.freelancerIds.tom,
            project_id: seed.projectIds.brandRefresh,
            description: 'Test work',
            hours: 10,
            rate: 100
        });
        expect(inv).toBeDefined();
        expect(inv.amount).toBe(1000);
        expect(inv.status).toBe('draft');
        expect(inv.invoice_number).toMatch(/^INV-/);
    });

    // M-04
    test('calculates invoice amount', () => {
        const inv = Invoice.create(db, {
            freelancer_id: seed.freelancerIds.tom,
            project_id: seed.projectIds.brandRefresh,
            description: 'Amount test',
            hours: 10,
            rate: 100
        });
        expect(inv.amount).toBe(1000.00);
    });

    // M-05
    test('lists freelancers', () => {
        const all = Freelancer.getAll(db);
        // 3 seeded + 1 from M-01
        expect(all.length).toBeGreaterThanOrEqual(3);
    });

    // M-06
    test('lists invoices by freelancer', () => {
        const invoices = Invoice.getAll(db, { freelancer_id: seed.freelancerIds.tom });
        // Tom has inv-0001, inv-0004, inv-0007, inv-0010 plus any created in tests
        expect(invoices.length).toBeGreaterThanOrEqual(4);
    });

    // M-07
    test('lists invoices by project', () => {
        const invoices = Invoice.getAll(db, { project_id: seed.projectIds.brandRefresh });
        // Brand Refresh: inv-0001, inv-0004, inv-0009, inv-0011 plus any created in tests
        expect(invoices.length).toBeGreaterThanOrEqual(4);
    });

    // M-08
    test('lists invoices by status', () => {
        const invoices = Invoice.getAll(db, { status: 'paid' });
        expect(invoices.length).toBe(4);
    });

    // M-09
    test('gets freelancer totals', () => {
        const totals = Freelancer.getTotals(db, seed.freelancerIds.tom);
        // Tom's seed invoices: 3400 (paid) + 2975 (paid) + 1020 (submitted) + 2125 (draft) = 9520
        // Plus 2 invoices created in M-03 and M-04 (1000 each, draft) = 2000
        // Total non-rejected: 11520
        expect(totals.total_invoiced).toBe(11520.00);
        // Paid: 3400 + 2975 = 6375
        expect(totals.total_paid).toBe(6375.00);
        // Outstanding (approved + submitted): 1020
        expect(totals.total_outstanding).toBe(1020.00);
    });
});
