# GigPay — Test Plan

## Testing Framework

- **Framework:** Jest 29.x
- **HTTP Testing:** supertest 7.x
- **Database:** In-memory SQLite via better-sqlite3 (`:memory:`)
- **Assertion style:** Jest `expect()` matchers. For HTTP: `expect(res.status).toBe(200)`, `expect(res.text).toContain('...')`.

---

## Test Setup (tests/setup.js)

```javascript
const { createDb } = require('../db');
const { createApp } = require('../server');

function createTestApp() {
    const db = createDb(':memory:');
    const app = createApp(db);
    return { app, db };
}

function seedTestData(db) {
    // Insert all seed data from SPEC.md tables with exact IDs, values, and dates.
    // Returns { freelancers: [...], projects: [...], invoices: [...] }
    // with references to inserted records for assertions.
    // ...
    return { freelancerIds, projectIds, invoiceIds };
}

function closeTestApp(db) {
    db.close();
}

module.exports = { createTestApp, seedTestData, closeTestApp };
```

### Lifecycle Pattern for Each Test File
```javascript
const request = require('supertest');
const { createTestApp, seedTestData, closeTestApp } = require('./setup');

let app, db, seed;

beforeAll(() => {
    ({ app, db } = createTestApp());
    seed = seedTestData(db);
});

afterAll(() => {
    closeTestApp(db);
});
```

For tests needing empty state (D-04, R-04): create a separate `describe` block with its own `beforeAll` that does NOT call `seedTestData`.

---

## Test Suites

### models.test.js — Data Model & CRUD Tests

| Test ID | Test Name | Setup | Action | Assert |
|---------|-----------|-------|--------|--------|
| M-01 | creates a freelancer | Empty DB | Call Freelancer.create(db, {name:"Test Dev", email:"test@email.com", specialty:"development", hourly_rate:100}) | Returns object with `id` (UUID format), name == "Test Dev" |
| M-02 | creates a project | Empty DB | Call Project.create(db, {name:"Test Project", client_name:"Acme", status:"active"}) | Returns object with `id`, name == "Test Project" |
| M-03 | creates an invoice | Seed 1 freelancer + 1 project | Call Invoice.create(db, {freelancer_id, project_id, description:"Test work", hours:10, rate:100}) | Returns object with amount == 1000, status == "draft", invoice_number matches INV-YYYY-001 |
| M-04 | calculates invoice amount | Seed 1 freelancer + 1 project | Invoice.create with hours=10, rate=100 | amount == 1000.00 |
| M-05 | lists freelancers | Seed 3 freelancers | Freelancer.getAll(db) | Array length == 3 |
| M-06 | lists invoices by freelancer | Seeded data (12 invoices) | Invoice.getAll(db, {freelancer_id: tomBradleyId}) | Returns 4 invoices (INV-001, 004, 007, 010) |
| M-07 | lists invoices by project | Seeded data | Invoice.getAll(db, {project_id: brandRefreshId}) | Returns 4 invoices (INV-001, 004, 009, 011) |
| M-08 | lists invoices by status | Seeded data | Invoice.getAll(db, {status: 'paid'}) | Returns 4 invoices |
| M-09 | gets freelancer totals | Seeded data | Freelancer.getTotals(db, tomBradleyId) | total_invoiced == 9520.00 (3400+2975+1020+2125), total_paid == 6375.00 (3400+2975), total_outstanding == 1020.00 (INV-007 submitted) |

### dashboard.test.js — Dashboard Route

| Test ID | Test Name | Fixtures | Action | Assert |
|---------|-----------|----------|--------|--------|
| D-01 | GET / returns 200 | Seeded | GET / | status 200 |
| D-02 | shows invoice summary cards | Seeded | GET / | body contains "12" (total invoices), "$14,875.00" (total paid) |
| D-03 | shows freelancer balances | Seeded | GET / | body contains "Tom Bradley", "Anya Petrov", "Jordan Miles" |
| D-04 | handles empty database | Empty (no seed) | GET / | status 200, body contains "$0" or "0" |

### freelancers.test.js — Freelancer Routes

| Test ID | Test Name | Fixtures | Action | Assert |
|---------|-----------|----------|--------|--------|
| F-01 | GET /freelancers returns 200 | Seeded | GET /freelancers | status 200 |
| F-02 | lists all freelancers | Seeded | GET /freelancers | body contains "Tom Bradley", "Anya Petrov", "Jordan Miles" |
| F-03 | shows totals per freelancer | Seeded | GET /freelancers | body contains "$6,375.00" (Tom total paid) |
| F-04 | GET /freelancers/:id returns detail | Seeded | GET /freelancers/{tomBradleyId} | status 200, body contains "Tom Bradley" |
| F-05 | shows freelancer invoices | Seeded | GET /freelancers/{tomBradleyId} | body contains "INV-2025-001", "INV-2025-004" |
| F-06 | returns 404 for invalid freelancer | Seeded | GET /freelancers/nonexistent-uuid | status 404 |

### projects.test.js — Project Routes

| Test ID | Test Name | Fixtures | Action | Assert |
|---------|-----------|----------|--------|--------|
| PJ-01 | GET /projects returns 200 | Seeded | GET /projects | status 200 |
| PJ-02 | lists all projects | Seeded | GET /projects | body contains "Brand Refresh", "Mobile App v2", "Q1 Blog Series", "Internal Tools" |
| PJ-03 | shows total invoiced per project | Seeded | GET /projects | body contains "$6,375.00" or "6,375" (Brand Refresh: 3400+2975+520+1200) |
| PJ-04 | GET /projects/:id returns detail | Seeded | GET /projects/{brandRefreshId} | status 200, body contains "Brand Refresh", "Northwind Traders" |
| PJ-05 | shows project invoices | Seeded | GET /projects/{brandRefreshId} | body contains "INV-2025-001" |
| PJ-06 | returns 404 for invalid project | Seeded | GET /projects/nonexistent-uuid | status 404 |

### invoices.test.js — Invoice Routes

| Test ID | Test Name | Fixtures | Action | Assert |
|---------|-----------|----------|--------|--------|
| I-01 | GET /invoices returns 200 | Seeded | GET /invoices | status 200 |
| I-02 | lists invoices sorted by date | Seeded | GET /invoices | INV-2025-011 (created 2026-03-02) appears before INV-2025-010 (created 2026-03-01) in body |
| I-03 | filters invoices by status | Seeded | GET /invoices?status=paid | body contains "INV-2025-001" AND does NOT contain "INV-2025-010" (draft) |
| I-04 | GET /invoices/new returns form | Seeded | GET /invoices/new | status 200, body contains `<form`, "freelancer_id", "description" |
| I-05 | POST /invoices creates draft | Seeded | POST /invoices with {freelancer_id: tomBradleyId, project_id: brandRefreshId, description: "Test work", hours: 5, rate: 85} | status 302 (redirect). DB query: 13 invoices total. New invoice has status "draft", amount == 425, invoice_number starts with "INV-" |
| I-06 | POST /invoices validates required fields | Seeded | POST /invoices with {} (empty body) | status 400, body contains "required" or error text |
| I-07 | POST /invoices validates hours > 0 | Seeded | POST /invoices with {freelancer_id, project_id, description:"x", hours:0, rate:85} | status 400, body contains "Hours" or error text |
| I-08 | POST /invoices/:id/submit transitions to submitted | Seeded | POST /invoices/inv-0010/submit (draft invoice) | status 302. DB query: invoice inv-0010 now has status "submitted", submitted_at is not null |
| I-09 | POST /invoices/:id/approve transitions to approved | Seeded | POST /invoices/inv-0007/approve (submitted invoice) | status 302. DB: status "approved" |
| I-10 | POST /invoices/:id/pay transitions to paid | Seeded | POST /invoices/inv-0005/pay (approved invoice) | status 302. DB: status "paid", paid_at is not null |
| I-11 | POST /invoices/:id/reject transitions to rejected | Seeded | POST /invoices/inv-0008/reject (submitted invoice) | status 302. DB: status "rejected" |
| I-12 | rejects invalid status transition | Seeded | POST /invoices/inv-0010/pay (draft → paid is invalid) | status 400, body contains "Invalid" |
| I-13 | returns 404 for invalid invoice | Seeded | POST /invoices/nonexistent-uuid/submit | status 404 |

### reports.test.js — Reports Route

| Test ID | Test Name | Fixtures | Action | Assert |
|---------|-----------|----------|--------|--------|
| R-01 | GET /reports returns 200 | Seeded | GET /reports | status 200 |
| R-02 | shows totals by freelancer | Seeded | GET /reports | body contains "Tom Bradley" and "$6,375.00" (Tom's paid total) |
| R-03 | shows totals by project | Seeded | GET /reports | body contains "Brand Refresh" and "$6,375.00" (Brand Refresh paid: 3400+2975) |
| R-04 | handles empty database | Empty | GET /reports | status 200, no errors |

---

## Coverage Target

- **Statement coverage:** 90%+
- **Branch coverage:** 80%+ (especially invoice status transition logic in models/invoice.js)
- Run with: `npm test -- --coverage`

---

## Test Commands

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run a specific suite
npm test -- tests/invoices.test.js

# Watch mode
npm test -- --watch
```

---

## KeyBank Integration Test Requirements

These tests cover the integration phases defined in SPEC.md. Each phase adds test cases for new routes, data model changes, and business logic.

### Phase 1: KeyVAM Tests — `tests/vam.test.js`

| Test ID | Test Name | Action | Assert |
|---------|-----------|--------|--------|
| V-01 | provision_vam_account | `POST /freelancers/:id/vam/provision` | 200, freelancer has `vam_account_id` (non-null), `vam_account_status` == "active" |
| V-02 | provision_already_provisioned | `POST /freelancers/:id/vam/provision` (already has VAM) | 400/409, no duplicate |
| V-03 | get_vam_status | `GET /freelancers/:id/vam/status` (provisioned) | 200, includes account ID, status, balance |
| V-04 | get_vam_status_no_account | `GET /freelancers/:id/vam/status` (no VAM) | 404 or null account |
| V-05 | close_vam_account | `POST /freelancers/:id/vam/close` | 200, `vam_account_status` == "closed" |
| V-06 | vam_event_logged | After provision | `vam_events` table has row with `event_type` == "account_created" |

### Phase 2: Account Validation Tests — `tests/account-validation.test.js`

| Test ID | Test Name | Action | Assert |
|---------|-----------|--------|--------|
| AV-01 | save_bank_details | `POST /freelancers/:id/bank` with routing + account | 200, fields stored |
| AV-02 | verify_bank | `POST /freelancers/:id/bank/verify` (bank saved) | 200, `bank_verified` == 1, `bank_match_score` ≥ 0 |
| AV-03 | verify_no_bank | `POST /freelancers/:id/bank/verify` (no bank saved) | 400, error message |
| AV-04 | get_bank_info | `GET /freelancers/:id/bank` | 200, returns routing (masked), account (masked), verified status |
| AV-05 | low_score_not_verified | `POST /freelancers/:id/bank/verify` (score < 70) | 200, `bank_verified` == 0 |

### Phase 3: Payment Origination Tests — `tests/payment-origination.test.js`

| Test ID | Test Name | Action | Assert |
|---------|-----------|--------|--------|
| PO-01 | pay_via_ach | `POST /invoices/:id/pay/ach` (approved invoice, verified bank) | 200, invoice status → "paid", `payment_rail` == "ach", `payment_status` == "initiated" |
| PO-02 | pay_via_rtp | `POST /invoices/:id/pay/rtp` (approved, RTP-eligible bank) | 200, `payment_rail` == "rtp", `payment_status` == "initiated" |
| PO-03 | pay_blocked_unverified | `POST /invoices/:id/pay/ach` (bank not verified) | 400, "Bank account not verified" |
| PO-04 | pay_blocked_wrong_status | `POST /invoices/:id/pay/ach` (invoice status = "draft") | 400, "Invoice not approved" |
| PO-05 | rtp_eligibility_check | `GET /freelancers/:id/rtp-eligible` | 200, returns `{ eligible: true/false }` |
| PO-06 | pay_blocked_no_vam | `POST /invoices/:id/pay/ach` (freelancer has no VAM) | 400, "No VAM account" |

### Phase 4: Payment Inquiry Tests — `tests/payment-inquiry.test.js`

| Test ID | Test Name | Action | Assert |
|---------|-----------|--------|--------|
| PI-01 | get_payment_status | `GET /invoices/:id/payment/status` (after pay) | 200, returns payment_status |
| PI-02 | get_pending_payments | `GET /invoices/payments/pending` | 200, array of invoices with payment_status "initiated"/"collected" |

### Phase 5: Reporting Tests — `tests/bank-reports.test.js`

| Test ID | Test Name | Action | Assert |
|---------|-----------|--------|--------|
| BR-01 | get_intraday | `GET /reports/intraday` | 200, per-freelancer balance data |
| BR-02 | get_previous_day | `GET /reports/previous-day?date=2026-03-03` | 200, per-freelancer daily summary |
| BR-03 | get_bank_ledger | `GET /freelancers/:id/bank-ledger?from=2026-01-01&to=2026-03-03` | 200, transaction list |
| BR-04 | get_reconciliation | `GET /reports/reconciliation?month=2026-03` | 200, app-vs-bank comparison |

### Phase 6: Webhook Tests — `tests/webhooks.test.js`

| Test ID | Test Name | Action | Assert |
|---------|-----------|--------|--------|
| WH-01 | receive_ach_settled | `POST /webhooks/key` with ACH settlement payload (AL00906) | 200, invoice `payment_status` → "settled", `payment_settled_at` set |
| WH-02 | receive_ach_return | `POST /webhooks/key` with ACH return payload | 200, `payment_status` → "returned", invoice status → "approved" |
| WH-03 | receive_rtp_settled | `POST /webhooks/key` with RTP confirmation (AL00907) | 200, `payment_status` → "settled" |
| WH-04 | duplicate_webhook | Same `alert_guid` twice | Idempotent: no duplicate event |
| WH-05 | get_webhook_log | `GET /webhooks/log` | 200, array of webhook events |

### Integration Test Summary

| Phase | Test File | Count |
|-------|-----------|-------|
| 1 - KeyVAM | vam.test.js | 6 |
| 2 - Account Validation | account-validation.test.js | 5 |
| 3 - Payment Origination | payment-origination.test.js | 6 |
| 4 - Payment Inquiry | payment-inquiry.test.js | 2 |
| 5 - Reporting | bank-reports.test.js | 4 |
| 6 - Webhooks | webhooks.test.js | 5 |
| **Total Integration** | | **28** |
