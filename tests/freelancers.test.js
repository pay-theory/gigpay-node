const request = require('supertest');
const { createTestApp, seedTestData, closeTestApp } = require('./setup');

describe('Freelancers', () => {
    let app, db, seed;

    beforeAll(() => {
        ({ app, db } = createTestApp());
        seed = seedTestData(db);
    });

    afterAll(() => {
        closeTestApp(db);
    });

    // F-01
    test('GET /freelancers returns 200', async () => {
        const res = await request(app).get('/freelancers');
        expect(res.status).toBe(200);
    });

    // F-02
    test('lists all freelancers', async () => {
        const res = await request(app).get('/freelancers');
        expect(res.text).toContain('Tom Bradley');
        expect(res.text).toContain('Anya Petrov');
        expect(res.text).toContain('Jordan Miles');
    });

    // F-03
    test('shows totals per freelancer', async () => {
        const res = await request(app).get('/freelancers');
        expect(res.text).toContain('$6,375.00');
    });

    // F-04
    test('GET /freelancers/:id returns detail', async () => {
        const res = await request(app).get(`/freelancers/${seed.freelancerIds.tom}`);
        expect(res.status).toBe(200);
        expect(res.text).toContain('Tom Bradley');
    });

    // F-05
    test('shows freelancer invoices', async () => {
        const res = await request(app).get(`/freelancers/${seed.freelancerIds.tom}`);
        expect(res.text).toContain('INV-2025-001');
        expect(res.text).toContain('INV-2025-004');
    });

    // F-06
    test('returns 404 for invalid freelancer', async () => {
        const res = await request(app).get('/freelancers/nonexistent-uuid');
        expect(res.status).toBe(404);
    });
});
