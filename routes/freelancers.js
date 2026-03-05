const express = require('express');
const router = express.Router();
const Freelancer = require('../models/freelancer');
const Invoice = require('../models/invoice');

router.get('/', (req, res) => {
    const db = req.app.locals.db;
    const freelancers = Freelancer.getAll(db);

    const freelancersWithTotals = freelancers.map(f => {
        const totals = Freelancer.getTotals(db, f.id);
        return { ...f, ...totals };
    });

    res.render('freelancers', { freelancers: freelancersWithTotals });
});

router.get('/:id', (req, res) => {
    const db = req.app.locals.db;
    const freelancer = Freelancer.getById(db, req.params.id);

    if (!freelancer) {
        return res.status(404).send('Freelancer not found');
    }

    const invoices = Invoice.getAll(db, { freelancer_id: freelancer.id });
    const totals = Freelancer.getTotals(db, freelancer.id);

    res.render('freelancer-detail', { freelancer, invoices, totals });
});

module.exports = router;
