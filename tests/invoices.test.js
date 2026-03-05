const request = require('supertest');
const { createTestApp, seedTestData, closeTestApp } = require('./setup');

describe('Invoices', () => {
    let app, db, seed;

    beforeAll(() => {
        ({ app, db } = createTestApp());
        seed = seedTestData(db);
    });

    afterAll(() => {
        closeTestApp(db);
    });

    // I-01
    test('GET /invoices returns 200', async () => {
        const res = await request(app).get('/invoices');
        expect(res.status).toBe(200);
    });

    // I-02
    test('lists invoices sorted by date descending', async () => {
        const res = await request(app).get('/invoices');
        const body = res.text;
        // INV-2025-011 (created 2026-03-02) should appear before INV-2025-010 (created 2026-03-01)
        const pos011 = body.indexOf('INV-2025-011');
        const pos010 = body.indexOf('INV-2025-010');
        expect(pos011).toBeLessThan(pos010);
    });

    // I-03
    test('filters invoices by status', async () => {
        const res = await request(app).get('/invoices?status=paid');
        expect(res.text).toContain('INV-2025-001');
        expect(res.text).not.toContain('INV-2025-010');
    });

    // I-04
    test('GET /invoices/new returns form', async () => {
        const res = await request(app).get('/invoices/new');
        expect(res.status).toBe(200);
        expect(res.text).toContain('<form');
        expect(res.text).toContain('freelancer_id');
        expect(res.text).toContain('description');
    });

    // I-05
    test('POST /invoices creates draft', async () => {
        const res = await request(app)
            .post('/invoices')
            .type('form')
            .send({
                freelancer_id: seed.freelancerIds.tom,
                project_id: seed.projectIds.brandRefresh,
                description: 'Test work',
                hours: 5,
                rate: 85
            });
        expect(res.status).toBe(302);
        const count = db.prepare('SELECT COUNT(*) as c FROM invoices').get().c;
        expect(count).toBe(13);
        const newest = db.prepare('SELECT * FROM invoices ORDER BY created_at DESC LIMIT 1').get();
        expect(newest.status).toBe('draft');
        expect(newest.amount).toBe(425);
        expect(newest.invoice_number).toMatch(/^INV-/);
    });

    // I-06
    test('POST /invoices validates required fields', async () => {
        const res = await request(app)
            .post('/invoices')
            .type('form')
            .send({});
        expect(res.status).toBe(400);
        expect(res.text).toMatch(/required|select/i);
    });

    // I-07
    test('POST /invoices validates hours > 0', async () => {
        const res = await request(app)
            .post('/invoices')
            .type('form')
            .send({
                freelancer_id: seed.freelancerIds.tom,
                project_id: seed.projectIds.brandRefresh,
                description: 'x',
                hours: 0,
                rate: 85
            });
        expect(res.status).toBe(400);
        expect(res.text).toContain('Hours');
    });

    // I-08
    test('POST /invoices/:id/submit transitions to submitted', async () => {
        const res = await request(app).post('/invoices/inv-0010/submit');
        expect(res.status).toBe(302);
        const invoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get('inv-0010');
        expect(invoice.status).toBe('submitted');
        expect(invoice.submitted_at).not.toBeNull();
    });

    // I-09
    test('POST /invoices/:id/approve transitions to approved', async () => {
        const res = await request(app).post('/invoices/inv-0007/approve');
        expect(res.status).toBe(302);
        const invoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get('inv-0007');
        expect(invoice.status).toBe('approved');
    });

    // I-10
    test('POST /invoices/:id/pay transitions to paid', async () => {
        const res = await request(app).post('/invoices/inv-0005/pay');
        expect(res.status).toBe(302);
        const invoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get('inv-0005');
        expect(invoice.status).toBe('paid');
        expect(invoice.paid_at).not.toBeNull();
    });

    // I-11
    test('POST /invoices/:id/reject transitions to rejected', async () => {
        const res = await request(app).post('/invoices/inv-0008/reject');
        expect(res.status).toBe(302);
        const invoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get('inv-0008');
        expect(invoice.status).toBe('rejected');
    });

    // I-12
    test('rejects invalid status transition', async () => {
        // inv-0010 was transitioned to submitted in I-08, so draft -> paid won't work
        // Let's use inv-0011 which is still draft
        const res = await request(app).post('/invoices/inv-0011/pay');
        expect(res.status).toBe(400);
        expect(res.text).toContain('Invalid');
    });

    // I-13
    test('returns 404 for invalid invoice', async () => {
        const res = await request(app).post('/invoices/nonexistent-uuid/submit');
        expect(res.status).toBe(404);
    });
});
