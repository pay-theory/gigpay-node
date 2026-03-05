const request = require('supertest');
const { createTestApp, seedTestData, closeTestApp } = require('./setup');

describe('Reports', () => {
    let app, db, seed;

    beforeAll(() => {
        ({ app, db } = createTestApp());
        seed = seedTestData(db);
    });

    afterAll(() => {
        closeTestApp(db);
    });

    // R-01
    test('GET /reports returns 200', async () => {
        const res = await request(app).get('/reports');
        expect(res.status).toBe(200);
    });

    // R-02
    test('shows totals by freelancer', async () => {
        const res = await request(app).get('/reports');
        expect(res.text).toContain('Tom Bradley');
        expect(res.text).toContain('$6,375.00');
    });

    // R-03
    test('shows totals by project', async () => {
        const res = await request(app).get('/reports');
        expect(res.text).toContain('Brand Refresh');
        expect(res.text).toContain('$6,375.00');
    });
});

describe('Reports empty database', () => {
    let emptyApp, emptyDb;

    beforeAll(() => {
        ({ app: emptyApp, db: emptyDb } = createTestApp());
    });

    afterAll(() => {
        closeTestApp(emptyDb);
    });

    // R-04
    test('handles empty database', async () => {
        const res = await request(emptyApp).get('/reports');
        expect(res.status).toBe(200);
    });
});
