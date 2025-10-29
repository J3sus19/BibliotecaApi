const db = require('../db');

async function createBook(req, res, next) {
  try {
    const { title, author, isbn, year, category, copies_available } = req.body;
    if (!title || !author || !isbn || copies_available == null) {
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }
    const q = `INSERT INTO books (title, author, isbn, year, category, copies_available)
               VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`;
    const { rows } = await db.query(q, [title, author, isbn, year, category, copies_available]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      err.status = 400;
      err.message = 'ISBN ya existe';
    }
    next(err);
  }
}

async function listBooks(req, res, next) {
  try {
    const { rows } = await db.query('SELECT * FROM books ORDER BY id');
    res.json(rows);
  } catch (err) { next(err); }
}

module.exports = { createBook, listBooks };
