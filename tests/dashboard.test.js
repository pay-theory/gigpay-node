const request = require('supertest');
const { createTestApp, seedTestData, closeTestApp } = require('./setup');

describe('Dashboard', () => {
    let app, db, seed;

    beforeAll(() => {
        ({ app, db } = createTestApp());
        seed = seedTestData(db);
    });

    afterAll(() => {
        closeTestApp(db);
    });

    // D-01
    test('GET / returns 200', async () => {
        const res = await request(app).get('/');
        expect(res.status).toBe(200);
    });

    // D-02
    test('shows invoice summary cards', async () => {
        const res = await request(app).get('/');
        expect(res.text).toContain('12');
        expect(res.text).toContain('$14,875.00');
    });

    // D-03
    test('shows freelancer balances', async () => {
        const res = await request(app).get('/');
        expect(res.text).toContain('Tom Bradley');
        expect(res.text).toContain('Anya Petrov');
        expect(res.text).toContain('Jordan Miles');
    });
});

describe('Dashboard empty database', () => {
    let emptyApp, emptyDb;

    beforeAll(() => {
        ({ app: emptyApp, db: emptyDb } = createTestApp());
    });

    afterAll(() => {
        closeTestApp(emptyDb);
    });

    // D-04
    test('handles empty database', async () => {
        const res = await request(emptyApp).get('/');
        expect(res.status).toBe(200);
        expect(res.text).toMatch(/\$0|0/);
    });
});
