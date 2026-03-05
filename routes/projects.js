const express = require('express');
const router = express.Router();
const Project = require('../models/project');
const Invoice = require('../models/invoice');

router.get('/', (req, res) => {
    const db = req.app.locals.db;
    const projects = Project.getAll(db);

    const projectsWithTotals = projects.map(p => {
        const totalInvoiced = db.prepare(
            'SELECT COALESCE(SUM(amount), 0) as total FROM invoices WHERE project_id = ?'
        ).get(p.id).total;
        return { ...p, total_invoiced: totalInvoiced };
    });

    res.render('projects', { projects: projectsWithTotals });
});

router.get('/:id', (req, res) => {
    const db = req.app.locals.db;
    const project = Project.getById(db, req.params.id);

    if (!project) {
        return res.status(404).send('Project not found');
    }

    const invoices = Invoice.getAll(db, { project_id: project.id });

    res.render('project-detail', { project, invoices });
});

module.exports = router;
