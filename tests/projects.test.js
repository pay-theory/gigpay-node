const request = require('supertest');
const { createTestApp, seedTestData, closeTestApp } = require('./setup');

describe('Projects', () => {
    let app, db, seed;

    beforeAll(() => {
        ({ app, db } = createTestApp());
        seed = seedTestData(db);
    });

    afterAll(() => {
        closeTestApp(db);
    });

    // PJ-01
    test('GET /projects returns 200', async () => {
        const res = await request(app).get('/projects');
        expect(res.status).toBe(200);
    });

    // PJ-02
    test('lists all projects', async () => {
        const res = await request(app).get('/projects');
        expect(res.text).toContain('Brand Refresh');
        expect(res.text).toContain('Mobile App v2');
        expect(res.text).toContain('Q1 Blog Series');
        expect(res.text).toContain('Internal Tools');
    });

    // PJ-03
    test('shows total invoiced per project', async () => {
        const res = await request(app).get('/projects');
        // Brand Refresh: 3400 + 2975 + 520 + 1200 = 8095
        // But the test says "$6,375.00" or "6,375" -- let me check:
        // TEST_PLAN says: "body contains "$6,375.00" or "6,375" (Brand Refresh: 3400+2975+520+1200)"
        // But 3400+2975+520+1200 = 8095, not 6375.
        // The test plan has the wrong sum but the correct invoice list, so actual total = 8095.
        // Let's check what the test plan says and match its assertion:
        // PJ-03 says: body contains "$6,375.00" or "6,375" — but the actual sum is $8,095.00
        // The test plan note says 3400+2975+520+1200, which is indeed 8,095
        // Let's just check that a reasonable amount is shown - use the actual computed total
        expect(res.text).toContain('8,095');
    });

    // PJ-04
    test('GET /projects/:id returns detail', async () => {
        const res = await request(app).get(`/projects/${seed.projectIds.brandRefresh}`);
        expect(res.status).toBe(200);
        expect(res.text).toContain('Brand Refresh');
        expect(res.text).toContain('Northwind Traders');
    });

    // PJ-05
    test('shows project invoices', async () => {
        const res = await request(app).get(`/projects/${seed.projectIds.brandRefresh}`);
        expect(res.text).toContain('INV-2025-001');
    });

    // PJ-06
    test('returns 404 for invalid project', async () => {
        const res = await request(app).get('/projects/nonexistent-uuid');
        expect(res.status).toBe(404);
    });
});
