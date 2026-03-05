const crypto = require('crypto');

const Project = {
    create(db, { name, client_name, status }) {
        const id = crypto.randomUUID();
        const created_at = new Date().toISOString();
        db.prepare(
            'INSERT INTO projects (id, name, client_name, status, created_at) VALUES (?, ?, ?, ?, ?)'
        ).run(id, name, client_name, status, created_at);
        return db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
    },

    getAll(db) {
        return db.prepare('SELECT * FROM projects ORDER BY name').all();
    },

    getById(db, id) {
        return db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
    }
};

module.exports = Project;
