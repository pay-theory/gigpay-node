const express = require('express');
const router = express.Router();
const Invoice = require('../models/invoice');
const Freelancer = require('../models/freelancer');
const Project = require('../models/project');

router.get('/', (req, res) => {
    const db = req.app.locals.db;
    const filters = {};
    if (req.query.status) {
        filters.status = req.query.status;
    }
    const invoices = Invoice.getAll(db, filters);
    res.render('invoices', { invoices, currentStatus: req.query.status || '' });
});

router.get('/new', (req, res) => {
    const db = req.app.locals.db;
    const freelancers = Freelancer.getAll(db);
    const projects = Project.getAll(db);
    res.render('invoice-form', { freelancers, projects, errors: [], values: {} });
});

router.post('/', (req, res) => {
    const db = req.app.locals.db;
    const { freelancer_id, project_id, description, hours, rate } = req.body;
    const errors = [];

    // Validation
    const freelancer = freelancer_id ? Freelancer.getById(db, freelancer_id) : null;
    if (!freelancer) {
        errors.push('Please select a freelancer.');
    }

    const project = project_id ? Project.getById(db, project_id) : null;
    if (!project) {
        errors.push('Please select a project.');
    }

    if (!description || description.trim() === '') {
        errors.push('Description is required.');
    }

    const parsedHours = parseFloat(hours);
    if (!hours || isNaN(parsedHours) || parsedHours <= 0) {
        errors.push('Hours must be greater than zero.');
    }

    const parsedRate = parseFloat(rate);
    if (!rate || isNaN(parsedRate) || parsedRate <= 0) {
        errors.push('Rate must be greater than zero.');
    }

    if (errors.length > 0) {
        const freelancers = Freelancer.getAll(db);
        const projects = Project.getAll(db);
        return res.status(400).render('invoice-form', {
            errors,
            freelancers,
            projects,
            values: req.body
        });
    }

    Invoice.create(db, {
        freelancer_id,
        project_id,
        description: description.trim(),
        hours: parsedHours,
        rate: parsedRate
    });

    res.redirect('/invoices');
});

// Status transitions
router.post('/:id/submit', (req, res) => {
    const db = req.app.locals.db;
    try {
        Invoice.transition(db, req.params.id, 'submitted');
        res.redirect('/invoices');
    } catch (err) {
        if (err.message.includes('not found')) {
            return res.status(404).send('Invoice not found');
        }
        return res.status(400).send('Invalid status transition');
    }
});

router.post('/:id/approve', (req, res) => {
    const db = req.app.locals.db;
    try {
        Invoice.transition(db, req.params.id, 'approved');
        res.redirect('/invoices');
    } catch (err) {
        if (err.message.includes('not found')) {
            return res.status(404).send('Invoice not found');
        }
        return res.status(400).send('Invalid status transition');
    }
});

router.post('/:id/pay', (req, res) => {
    const db = req.app.locals.db;
    try {
        Invoice.transition(db, req.params.id, 'paid');
        res.redirect('/invoices');
    } catch (err) {
        if (err.message.includes('not found')) {
            return res.status(404).send('Invoice not found');
        }
        return res.status(400).send('Invalid status transition');
    }
});

router.post('/:id/reject', (req, res) => {
    const db = req.app.locals.db;
    try {
        Invoice.transition(db, req.params.id, 'rejected');
        res.redirect('/invoices');
    } catch (err) {
        if (err.message.includes('not found')) {
            return res.status(404).send('Invoice not found');
        }
        return res.status(400).send('Invalid status transition');
    }
});

module.exports = router;
