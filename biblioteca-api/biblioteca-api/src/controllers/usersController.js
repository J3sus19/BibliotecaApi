const db = require('../db');

async function createUser(req, res, next) {
  try {
    const { name, email } = req.body;
    if (!name || !email) return res.status(400).json({ error: 'Faltan campos' });
    const q = `INSERT INTO users (name, email) VALUES ($1,$2) RETURNING *`;
    const { rows } = await db.query(q, [name, email]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') { err.status = 400; err.message = 'Email ya existe'; }
    next(err);
  }
}

module.exports = { createUser };
