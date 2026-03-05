# GigPay — Product Specification

## Overview

GigPay is a freelancer invoice and payment tracking platform built with Node.js and Express. A small agency (Bright Pixel Creative) uses it to manage invoices from their freelance contractors. Contractors submit invoices, the agency marks them paid or pending, and everyone tracks payment status through a shared web interface.

**Purpose as a demo:** This app is the "before" state. All payments funnel through a single agency bank account with no separation of funds per contractor. An AI coding tool will be used to integrate KeyVAM, adding virtual sub-accounts per freelancer for payment routing, balance tracking, and reconciliation.

---

## Personas

| Name | Role | Description |
|------|------|-------------|
| Rachel Nguyen | Agency Owner | Runs Bright Pixel Creative. Approves invoices and initiates payments. |
| Tom Bradley | Freelance Designer | Submits invoices for design work. Wants to see payment status. |
| Anya Petrov | Freelance Developer | Submits invoices for dev work. Wants to see payment status. |
| Jordan Miles | Freelance Copywriter | Submits invoices for writing. New to the platform. |

---

## Data Model

### SQL Schema

```sql
CREATE TABLE IF NOT EXISTS freelancers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    specialty TEXT NOT NULL,
    hourly_rate REAL NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    client_name TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('active', 'completed', 'on_hold')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY,
    invoice_number TEXT NOT NULL UNIQUE,
    freelancer_id TEXT NOT NULL REFERENCES freelancers(id),
    project_id TEXT NOT NULL REFERENCES projects(id),
    description TEXT NOT NULL,
    hours REAL NOT NULL CHECK(hours > 0),
    rate REAL NOT NULL CHECK(rate > 0),
    amount REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'submitted', 'approved', 'paid', 'rejected')),
    submitted_at TEXT,
    paid_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

UUIDs are generated with the `uuid` npm package (v4). Datetimes are stored as ISO 8601 strings.

---

## Seed Data

All seed data is deterministic. No random values. UUIDs are fixed for reproducibility.

### Freelancers

| id | name | email | specialty | hourly_rate | created_at |
|----|------|-------|-----------|-------------|------------|
| f1a00000-0000-0000-0000-000000000001 | Tom Bradley | tom.bradley@email.com | design | 85 | 2025-01-15T10:00:00.000Z |
| f1a00000-0000-0000-0000-000000000002 | Anya Petrov | anya.petrov@email.com | development | 120 | 2025-01-15T10:00:00.000Z |
| f1a00000-0000-0000-0000-000000000003 | Jordan Miles | jordan.miles@email.com | copywriting | 65 | 2025-02-01T10:00:00.000Z |

### Projects

| id | name | client_name | status | created_at |
|----|------|-------------|--------|------------|
| p2b00000-0000-0000-0000-000000000001 | Brand Refresh | Northwind Traders | active | 2025-01-20T10:00:00.000Z |
| p2b00000-0000-0000-0000-000000000002 | Mobile App v2 | Contoso Ltd | active | 2025-02-01T10:00:00.000Z |
| p2b00000-0000-0000-0000-000000000003 | Q1 Blog Series | Northwind Traders | completed | 2025-01-10T10:00:00.000Z |
| p2b00000-0000-0000-0000-000000000004 | Internal Tools | Bright Pixel (internal) | on_hold | 2025-03-01T10:00:00.000Z |

### Invoices (12 total)

| id | invoice_number | freelancer_id (suffix) | project_id (suffix) | description | hours | rate | amount | status | submitted_at | paid_at | created_at |
|----|---------------|----------------------|--------------------|-|-|-|-|-|-|-|-|
| inv-0001 | INV-2025-001 | ...0001 (Tom) | ...0001 (Brand Refresh) | Logo redesign and brand guidelines | 40 | 85 | 3400.00 | paid | 2025-11-01T10:00:00Z | 2025-11-15T10:00:00Z | 2025-10-28T10:00:00Z |
| inv-0002 | INV-2025-002 | ...0002 (Anya) | ...0002 (Mobile App v2) | React Native navigation overhaul | 60 | 120 | 7200.00 | paid | 2025-11-05T10:00:00Z | 2025-11-20T10:00:00Z | 2025-11-01T10:00:00Z |
| inv-0003 | INV-2025-003 | ...0003 (Jordan) | ...0003 (Q1 Blog Series) | 5 blog posts for Q1 campaign | 20 | 65 | 1300.00 | paid | 2025-12-01T10:00:00Z | 2025-12-10T10:00:00Z | 2025-11-28T10:00:00Z |
| inv-0004 | INV-2025-004 | ...0001 (Tom) | ...0001 (Brand Refresh) | Social media templates | 35 | 85 | 2975.00 | paid | 2025-12-05T10:00:00Z | 2026-01-05T10:00:00Z | 2025-12-01T10:00:00Z |
| inv-0005 | INV-2025-005 | ...0002 (Anya) | ...0002 (Mobile App v2) | Payment flow integration | 45 | 120 | 5400.00 | approved | 2026-01-15T10:00:00Z | NULL | 2026-01-10T10:00:00Z |
| inv-0006 | INV-2025-006 | ...0003 (Jordan) | ...0003 (Q1 Blog Series) | Email newsletter copy | 15 | 65 | 975.00 | approved | 2026-01-20T10:00:00Z | NULL | 2026-01-18T10:00:00Z |
| inv-0007 | INV-2025-007 | ...0001 (Tom) | ...0004 (Internal Tools) | Admin dashboard wireframes | 12 | 85 | 1020.00 | submitted | 2026-02-20T10:00:00Z | NULL | 2026-02-18T10:00:00Z |
| inv-0008 | INV-2025-008 | ...0002 (Anya) | ...0004 (Internal Tools) | API endpoint development | 20 | 120 | 2400.00 | submitted | 2026-02-22T10:00:00Z | NULL | 2026-02-20T10:00:00Z |
| inv-0009 | INV-2025-009 | ...0003 (Jordan) | ...0001 (Brand Refresh) | Brand voice guidelines doc | 8 | 65 | 520.00 | submitted | 2026-02-25T10:00:00Z | NULL | 2026-02-23T10:00:00Z |
| inv-0010 | INV-2025-010 | ...0001 (Tom) | ...0002 (Mobile App v2) | App icon and splash screen | 25 | 85 | 2125.00 | draft | NULL | NULL | 2026-03-01T10:00:00Z |
| inv-0011 | INV-2025-011 | ...0002 (Anya) | ...0001 (Brand Refresh) | Interactive style guide | 10 | 120 | 1200.00 | draft | NULL | NULL | 2026-03-02T10:00:00Z |
| inv-0012 | INV-2025-012 | ...0003 (Jordan) | ...0002 (Mobile App v2) | In-app copy and microcopy | 30 | 65 | 1950.00 | rejected | 2026-02-10T10:00:00Z | NULL | 2026-02-08T10:00:00Z |

**Note on IDs:** In seed.js, use the full UUID format shown in the freelancers/projects tables. For invoices, use `inv-0001` through `inv-0012` as the full UUID (keep them simple and predictable for tests).

### Computed Totals

| Metric | Value |
|--------|-------|
| Total invoices | 12 |
| Total invoiced amount | $30,465.00 |
| Total paid | $14,875.00 (INV-001 through INV-004) |
| Total approved (pending payment) | $6,375.00 (INV-005 + INV-006) |
| Total submitted (pending approval) | $3,940.00 (INV-007 + INV-008 + INV-009) |
| Total draft | $3,325.00 (INV-010 + INV-011) |
| Total rejected | $1,950.00 (INV-012) |

**Per-freelancer outstanding (approved + submitted):**
| Freelancer | Owed |
|-----------|------|
| Tom Bradley | $1,020.00 (INV-007 submitted) |
| Anya Petrov | $7,800.00 (INV-005 approved + INV-008 submitted) |
| Jordan Miles | $1,495.00 (INV-006 approved + INV-009 submitted) |

---

## Routes & Pages

### GET /
**Dashboard.** Returns HTTP 200.

View: `dashboard.ejs`

Content:
- Four Bootstrap `card` components in a row:
  - "Total Invoices" — count of all invoices (12)
  - "Total Paid" — sum of amounts where status="paid", formatted "$XX,XXX.XX"
  - "Pending Approval" — sum of amounts where status IN ("submitted", "approved"), formatted
  - "Outstanding" — same as Pending Approval (this is what's owed to freelancers)
- Below cards: Bootstrap `table` of freelancers with columns:
  - Name (linked to `/freelancers/{id}`), Specialty, Total Owed (approved + submitted invoices)

### GET /freelancers
**Freelancer list.** Returns HTTP 200.

View: `freelancers.ejs`

Content:
- Bootstrap `table`:
  - Columns: Name (linked to `/freelancers/{id}`), Email, Specialty, Hourly Rate, Total Invoiced, Total Paid, Outstanding
  - Total Invoiced = sum of ALL invoice amounts for this freelancer
  - Total Paid = sum of amounts where status="paid"
  - Outstanding = sum of amounts where status IN ("approved", "submitted")

### GET /freelancers/:id
**Freelancer detail.** Returns HTTP 200 on found, HTTP 404 (send `res.status(404).send('Freelancer not found')`) on not found.

View: `freelancer-detail.ejs`

Content:
- Freelancer name as `<h1>`, email, specialty, hourly rate
- Bootstrap `table` of this freelancer's invoices sorted by created_at descending:
  - Columns: Invoice #, Project, Hours, Rate, Amount, Status (badge), Date

### GET /projects
**Project list.** Returns HTTP 200.

View: `projects.ejs`

Content:
- Bootstrap `table`:
  - Columns: Name (linked to `/projects/{id}`), Client, Status (badge), Total Invoiced

Status badges:
- "active" → `<span class="badge bg-success">Active</span>`
- "completed" → `<span class="badge bg-secondary">Completed</span>`
- "on_hold" → `<span class="badge bg-warning text-dark">On Hold</span>`

### GET /projects/:id
**Project detail.** Returns HTTP 200 on found, HTTP 404 on not found.

View: `project-detail.ejs`

Content:
- Project name as `<h1>`, client name, status badge
- Bootstrap `table` of invoices for this project sorted by created_at descending

### GET /invoices
**Invoice list.** Returns HTTP 200.

View: `invoices.ejs`

Content:
- Filter: `<select>` dropdown with options: "All Statuses", "Draft", "Submitted", "Approved", "Paid", "Rejected"
  - Maps to `?status=draft`, etc. JavaScript onchange navigates.
- Bootstrap `table`:
  - Columns: Invoice #, Freelancer, Project, Amount, Status, Date
  - Sorted by created_at descending
- Status badges:
  - "draft" → `<span class="badge bg-secondary">Draft</span>`
  - "submitted" → `<span class="badge bg-info">Submitted</span>`
  - "approved" → `<span class="badge bg-primary">Approved</span>`
  - "paid" → `<span class="badge bg-success">Paid</span>`
  - "rejected" → `<span class="badge bg-danger">Rejected</span>`
- Action buttons per row based on current status:
  - draft → "Submit" button (POST form to `/invoices/{id}/submit`)
  - submitted → "Approve" button + "Reject" button
  - approved → "Pay" button
  - paid → no actions
  - rejected → no actions
- Each action button is a `<form method="POST" style="display:inline">` with a `<button>` inside.
- "New Invoice" button links to `/invoices/new`

### GET /invoices/new
**New invoice form.** Returns HTTP 200.

View: `invoice-form.ejs`

Content:
- `<form method="POST" action="/invoices">`
- Fields:
  - Freelancer: `<select name="freelancer_id">` — all freelancers, display "Name (Specialty)"
  - Project: `<select name="project_id">` — all projects, display "Name — Client"
  - Description: `<input type="text" name="description" required>`
  - Hours: `<input type="number" name="hours" step="0.5" min="0.5" required>`
  - Rate: `<input type="number" name="rate" step="0.01" min="0.01" required>` — pre-filled via JavaScript when freelancer is selected (set to freelancer's hourly_rate)
  - Submit button
- If errors exist (passed via query param or re-render), show in Bootstrap alert.

### POST /invoices
**Create invoice.** Validates, creates with status "draft".

Validation:
1. `freelancer_id` must reference existing freelancer → error: "Please select a freelancer."
2. `project_id` must reference existing project → error: "Please select a project."
3. `description` must be non-empty → error: "Description is required."
4. `hours` must be > 0 → error: "Hours must be greater than zero."
5. `rate` must be > 0 → error: "Rate must be greater than zero."

On success: calculate `amount = hours * rate`, generate invoice_number using `getNextInvoiceNumber()`, set status="draft", redirect HTTP 302 to `/invoices`.
On failure: re-render form with HTTP 400 and errors.

**`getNextInvoiceNumber` logic:** Query max invoice_number, parse the numeric suffix, increment by 1. Format: `INV-{YYYY}-{NNN}` where YYYY is current year and NNN is zero-padded 3 digits. If no invoices exist, start at INV-{YYYY}-001.

### POST /invoices/:id/submit
Transition draft → submitted. Set submitted_at to `new Date().toISOString()`.
On success: redirect 302 to `/invoices`.
On invalid transition: respond HTTP 400 with "Invalid status transition".
On not found: respond HTTP 404.

### POST /invoices/:id/approve
Transition submitted → approved. On success: redirect 302.
On invalid transition: HTTP 400. On not found: HTTP 404.

### POST /invoices/:id/pay
Transition approved → paid. Set paid_at to `new Date().toISOString()`.
On success: redirect 302. On invalid transition: HTTP 400. On not found: HTTP 404.

### POST /invoices/:id/reject
Transition submitted → rejected. On success: redirect 302.
On invalid transition: HTTP 400. On not found: HTTP 404.

### GET /reports
**Payment summary.** Returns HTTP 200.

View: `reports.ejs`

Content:
- **Section 1: "Payments by Freelancer"**
  - Table: Freelancer Name, Total Paid (sum of paid invoices), Invoice Count (paid only)
- **Section 2: "Payments by Project"**
  - Table: Project Name, Client, Total Paid, Invoice Count (paid only)
- **Section 3: "Monthly Payments"**
  - Table: Month (formatted "Month YYYY"), Total Paid, Invoice Count
  - Only months with paid invoices appear. Sorted by date descending.

---

## EJS Layout Pattern

Do NOT use ejs-mate. Use manual `<%- include() %>` for header and footer:

**views/header.ejs:**
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>GigPay</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body>
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark mb-4">
        <div class="container">
            <a class="navbar-brand" href="/">GigPay</a>
            <div class="navbar-nav">
                <a class="nav-link" href="/">Dashboard</a>
                <a class="nav-link" href="/freelancers">Freelancers</a>
                <a class="nav-link" href="/projects">Projects</a>
                <a class="nav-link" href="/invoices">Invoices</a>
                <a class="nav-link" href="/reports">Reports</a>
            </div>
        </div>
    </nav>
    <div class="container">
```

**views/footer.ejs:**
```html
    </div>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
```

Every view uses: `<%- include('header') %>` at top and `<%- include('footer') %>` at bottom.

---

## Technical Stack

| Component | Choice | Version |
|-----------|--------|---------|
| Runtime | Node.js | 20+ |
| Framework | Express | 4.21.x |
| Database | SQLite | via better-sqlite3 11.x |
| Templates | EJS | 3.1.x |
| CSS | Bootstrap | 5.3.3 via CDN |
| UUID | uuid | 9.x |
| Testing | Jest | 29.x |
| HTTP Testing | supertest | 7.x |

---

## Application Architecture

### server.js
```javascript
const express = require('express');
const path = require('path');

function createApp(db) {
    const app = express();
    app.set('view engine', 'ejs');
    app.set('views', path.join(__dirname, 'views'));
    app.use(express.urlencoded({ extended: true }));
    app.use(express.json());

    // Attach db to app for routes to access
    app.locals.db = db;

    // Register routes
    app.use('/', require('./routes/dashboard'));
    app.use('/freelancers', require('./routes/freelancers'));
    app.use('/projects', require('./routes/projects'));
    app.use('/invoices', require('./routes/invoices'));
    app.use('/reports', require('./routes/reports'));

    return app;
}

module.exports = { createApp };

// Start server only when run directly
if (require.main === module) {
    const { createDb } = require('./db');
    const db = createDb('./data/gigpay.db');
    const app = createApp(db);
    app.listen(3000, () => console.log('GigPay running at http://localhost:3000'));
}
```

### db.js
```javascript
const Database = require('better-sqlite3');

function createDb(filepath) {
    const db = new Database(filepath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');

    // Create tables using the exact SQL schema from SPEC.md
    db.exec(`...the CREATE TABLE statements...`);

    return db;
}

module.exports = { createDb };
```

Routes access the database via `req.app.locals.db`.

---

## Project Structure

```
gigpay/
├── server.js               # Express app factory + start
├── db.js                   # Database init with schema
├── models/
│   ├── freelancer.js       # Freelancer CRUD functions
│   ├── project.js          # Project CRUD functions
│   └── invoice.js          # Invoice CRUD + status transitions
├── routes/
│   ├── dashboard.js        # Express Router, GET /
│   ├── freelancers.js      # Express Router, /freelancers routes
│   ├── projects.js         # Express Router, /projects routes
│   ├── invoices.js         # Express Router, /invoices routes
│   └── reports.js          # Express Router, GET /reports
├── views/
│   ├── header.ejs          # HTML head + navbar
│   ├── footer.ejs          # Closing tags + scripts
│   ├── dashboard.ejs
│   ├── freelancers.ejs
│   ├── freelancer-detail.ejs
│   ├── projects.ejs
│   ├── project-detail.ejs
│   ├── invoices.ejs
│   ├── invoice-form.ejs
│   └── reports.ejs
├── seed.js                 # Deterministic seeder
├── data/                   # Created by seed.js, holds gigpay.db
├── package.json
├── tests/
│   ├── setup.js            # Test app factory + seed helper
│   ├── models.test.js
│   ├── dashboard.test.js
│   ├── freelancers.test.js
│   ├── projects.test.js
│   ├── invoices.test.js
│   └── reports.test.js
├── SPEC.md
├── TEST_PLAN.md
├── BUILD_PLAN.md
└── README.md
```

---

## VAM Integration Surface (for future reference)

These are the points where KeyVAM would be integrated. The current app does NOT implement these.

1. **Virtual account per Freelancer** — Each freelancer gets a VAM sub-account. The `freelancers` table would gain a `vam_account_id` column.
2. **Payment routing** — When an invoice is marked "paid", funds would be routed to the freelancer's virtual sub-account via ACH or RTP.
3. **Balance tracking** — Freelancer detail page would show their virtual account balance from VAM.
4. **Disbursement** — A new "disburse" action would transfer funds from the freelancer's virtual account to their external bank account.
5. **Reconciliation** — Reports page would pull per-freelancer transaction history from VAM.

---

## KeyBank Product Integration Requirements

These are the features to be built by integrating KeyBank's API products. Each phase adds a Key product. The integration tool will build the actual API calls — these requirements define **what** each feature does, what data model changes are needed, what new routes/UI are required, and what the user-facing behavior should be.

### Phase 1: KeyVAM — Virtual Sub-Accounts per Freelancer

**Key Product:** KeyVAM (Virtual Account Management)

**Purpose:** Each freelancer gets their own virtual sub-account under the consulting agency's single physical KeyBank account. When invoices are paid, funds land in the freelancer's virtual account. This creates a holding/escrow layer — money is earmarked per freelancer before being disbursed to their personal bank.

**Data Model Changes:**
- `freelancers` table: add `vam_account_id` (TEXT, nullable) — the KeyVAM sub-account identifier
- `freelancers` table: add `vam_account_status` (TEXT, nullable) — "active", "closed", "pending"
- New table `vam_events`: `id` (INTEGER PK), `freelancer_id` (FK), `event_type` (TEXT: "account_created", "account_closed", "balance_checked", "funds_credited"), `payload` (TEXT/JSON), `created_at` (TEXT)

**New Features:**
- When a freelancer is onboarded (first project assigned), provision a VAM sub-account and store the `vam_account_id`
- Freelancer detail page shows VAM account ID and status
- When a freelancer is deactivated, close the VAM sub-account
- Dashboard gains a "VAM Accounts" summary card: active accounts, total held balance

**New Routes:**
- `POST /freelancers/:id/vam/provision` — create VAM sub-account, store `vam_account_id`
- `POST /freelancers/:id/vam/close` — close VAM sub-account
- `GET /freelancers/:id/vam/status` — return VAM account details (balance, status, recent activity)

---

### Phase 2: Account Validation — Verify Freelancer Bank Accounts

**Key Product:** Account Validation API v2

**Purpose:** Before paying a freelancer via ACH or RTP, verify that their bank account is real and they are an authorized account holder. This prevents sending money to wrong or fraudulent accounts.

**Data Model Changes:**
- `freelancers` table: add `bank_routing` (TEXT, nullable), `bank_account` (TEXT, nullable), `bank_verified` (BOOLEAN, default 0), `bank_verified_at` (TEXT, nullable), `bank_match_score` (INTEGER, nullable)

**New Features:**
- Freelancer detail page gains a "Bank Account" section: routing (masked), account (masked), verification badge
- "Add Bank Account" form on freelancer detail page: routing number, account number
- "Verify" button calls Account Validation API — matches freelancer name against account ownership
- Verification result: match score (0-100) and status displayed. Score ≥ 70 = verified.
- Payment (Phase 3) blocked if freelancer's bank is not verified
- Freelancer list page adds a "Bank" column: ✓ verified / ✗ unverified / — no account

**New Routes:**
- `POST /freelancers/:id/bank` — save bank routing + account details
- `POST /freelancers/:id/bank/verify` — call Account Validation, store result
- `GET /freelancers/:id/bank` — return bank info with verification status

---

### Phase 3: Payment Origination — Pay Freelancers via ACH and RTP

**Key Products:** ACH Origination API (SEC code: PPD — prearranged personal payments) + RTP Send Payment API

**Purpose:** When an invoice is approved for payment, the agency can send funds to the freelancer's verified bank account via ACH (standard, 1-2 day settlement) or RTP (instant, 24/7). Funds are sourced from the freelancer's VAM sub-account.

**Data Model Changes:**
- `invoices` table: add `payment_rail` (TEXT, nullable) — "ach", "rtp", or null (pre-integration)
- `invoices` table: add `payment_trace` (TEXT, nullable) — ACH trace number or RTP transaction ID
- `invoices` table: add `payment_reference` (TEXT, nullable) — PAR number (ACH) or sender's reference (RTP)
- `invoices` table: add `payment_initiated_at` (TEXT, nullable)
- `invoices` table: add `payment_settled_at` (TEXT, nullable)
- `invoices` table: add `payment_status` (TEXT, nullable) — "initiated", "collected", "settled", "returned", "failed"

**New Features:**
- Invoice detail page (when status = "approved"): gains "Pay via ACH" and "Pay via RTP" buttons
- "Pay via ACH" submits PPD credit to freelancer's bank. Same-day ACH option if before 3 PM EST.
- "Pay via RTP" first checks if freelancer's bank participates in RTP network (participant lookup). If not, RTP button disabled with tooltip "Bank does not support instant payments."
- On payment initiation: invoice status transitions from "approved" to "paid", `payment_status` set to "initiated"
- Invoice list and freelancer detail show `payment_rail` badge (ACH / RTP) and `payment_status`
- New invoice lifecycle status: approved → paid (initiated) → paid (settled). If returned → status reverts to "approved" with error note.

**New Routes:**
- `POST /invoices/:id/pay/ach` — initiate ACH PPD credit. Body: `{ same_day: boolean }`
- `POST /invoices/:id/pay/rtp` — initiate RTP payment
- `GET /freelancers/:id/rtp-eligible` — check if freelancer's bank participates in RTP network

---

### Phase 4: Payment Inquiry — Track Payout Status

**Key Products:** ACH Inquiry API + RTP Inquiry API

**Purpose:** After initiating a freelancer payout, track its status through the banking system. Know when funds are collected, settled, or returned.

**Data Model Changes:**
- No new tables. Updates `payment_status` and `payment_settled_at` on existing `invoices` records.

**New Features:**
- Invoice detail page shows payment tracking timeline: Initiated → Collected → Settled (with timestamps)
- "Refresh Payment Status" button queries the appropriate inquiry API (ACH or RTP based on `payment_rail`)
- ACH Inquiry: search by PAR number or trace number. Returns current status + return reason if applicable.
- RTP Inquiry: search by transaction ID. Returns delivery confirmation or failure reason.
- Freelancer detail page: "Payment History" section shows all paid invoices with settlement status
- If ACH returns (e.g., account closed, insufficient funds in agency account): `payment_status` → "returned", invoice status back to "approved"

**New Routes:**
- `GET /invoices/:id/payment/status` — query ACH or RTP inquiry for current status
- `GET /invoices/payments/pending` — list all invoices with `payment_status` = "initiated" or "collected"

---

### Phase 5: Reporting — Intraday & Previous Day

**Key Products:** Intraday Reporting API + Previous Day Reporting API

**Purpose:** Pull real-time and historical banking data for each freelancer's VAM sub-account. Replace the current "calculated from app data" reports with bank-sourced truth.

**Data Model Changes:**
- No permanent model changes. Report data is fetched live from Key APIs.

**New Features:**
- **Intraday balance widget (dashboard):** Real-time balance for each freelancer's VAM account. Shows how much is held for each freelancer right now.
- **Previous Day report:** For any date range, show per-freelancer: opening balance, credits (from invoice payments into VAM), debits (from payouts to freelancer bank), closing balance.
- **Freelancer detail → "Bank Ledger" section:** Real transactions from the freelancer's VAM sub-account, sourced from Previous Day API. Every credit and debit with bank timestamps.
- **Reconciliation report:** "App says paid $X to freelancer" vs "Bank confirms $X sent." Highlights discrepancies.
- **Aging report enhancement:** Unpaid invoices cross-referenced with VAM balances — "This freelancer has $5,400 in their VAM account waiting for disbursement."

**New Routes:**
- `GET /reports/intraday` — current-day balances for all freelancer VAM accounts
- `GET /reports/previous-day?date=YYYY-MM-DD` — prior-day summary for all freelancer VAM accounts
- `GET /freelancers/:id/bank-ledger?from=YYYY-MM-DD&to=YYYY-MM-DD` — VAM sub-account transaction history
- `GET /reports/reconciliation?month=YYYY-MM` — app-vs-bank reconciliation report

---

### Phase 6: Webhooks — Real-Time Payment Notifications

**Key Products:** KeyBank Webhooks (ACH: AL00906, RTP: AL00907)

**Purpose:** Instead of polling inquiry APIs for payment status, receive push notifications when freelancer payouts are settled, returned, or fail.

**Data Model Changes:**
- New table `webhook_events`: `id` (INTEGER PK), `alert_code` (TEXT), `alert_guid` (TEXT UNIQUE), `event_type` (TEXT), `payload` (TEXT/JSON), `processed` (BOOLEAN default 0), `received_at` (TEXT), `processed_at` (TEXT)

**New Features:**
- Webhook receiver endpoint accepts Key's HTTP POST with `alertNotificationRequest` payload (up to 100 alerts per call)
- On ACH settlement (AL00906): automatically update invoice's `payment_status` to "settled" and set `payment_settled_at`
- On ACH return (AL00906 with return code): update `payment_status` to "returned", revert invoice to "approved", log reason
- On RTP confirmation (AL00907): update `payment_status` to "settled"
- Dashboard gains "Activity Feed" showing recent webhook events: "INV-0005 settled via ACH", "INV-0008 returned — insufficient funds"
- Webhook event log page: all received events with status, for debugging

**New Routes:**
- `POST /webhooks/key` — receiver endpoint for KeyBank webhook POST. Validates `alertNotificationRequest`, logs, and processes.
- `GET /webhooks/log` — admin view of received webhook events

---

### Integration Phase Summary

| Phase | Key Product | What It Adds to GigPay |
|-------|------------|------------------------|
| 1 | KeyVAM | Virtual sub-account per freelancer (holding/escrow) |
| 2 | Account Validation | Verify freelancer bank accounts before payout |
| 3 | ACH Origination (PPD) + RTP | Pay freelancers via ACH or instant RTP |
| 4 | ACH Inquiry + RTP Inquiry | Track payout status (settled/returned) |
| 5 | Intraday + Previous Day | Real-time balances, bank-sourced reports, reconciliation |
| 6 | Webhooks | Push notifications for payment settlement/returns |

---

## Run Instructions

```bash
cd gigpay
npm install
node seed.js
node server.js
# App available at http://localhost:3000
```
