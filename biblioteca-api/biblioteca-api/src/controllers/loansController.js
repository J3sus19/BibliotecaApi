const db = require('../db');

async function countActiveLoans(user_id) {
  const q = `SELECT count(*) FROM loans WHERE user_id=$1 AND returned_at IS NULL`;
  const { rows } = await db.query(q, [user_id]);
  return parseInt(rows[0].count, 10);
}

async function createLoan(req, res, next) {
  try {
    const { user_id, book_id } = req.body;
    if (!user_id || !book_id) return res.status(400).json({ error: 'user_id y book_id son obligatorios' });

    const bookQ = `SELECT copies_available FROM books WHERE id=$1`;
    const bookRes = await db.query(bookQ, [book_id]);
    if (bookRes.rows.length === 0) return res.status(404).json({ error: 'Libro no encontrado' });
    const copies = bookRes.rows[0].copies_available;
    if (copies <= 0) return res.status(400).json({ error: 'No hay copias disponibles' });

    const activeCount = await countActiveLoans(user_id);
    if (activeCount >= 3) return res.status(400).json({ error: 'Usuario tiene 3 préstamos activos' });

    // transaction to avoid race conditions
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      const loanDateQ = `INSERT INTO loans (user_id, book_id, loan_date, due_date)
                         VALUES ($1,$2, CURRENT_DATE, CURRENT_DATE + INTERVAL '10 days') RETURNING *`;
      const loanRes = await client.query(loanDateQ, [user_id, book_id]);
      const updQ = `UPDATE books SET copies_available = copies_available - 1 WHERE id=$1`;
      await client.query(updQ, [book_id]);
      await client.query('COMMIT');
      res.status(201).json(loanRes.rows[0]);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

  } catch (err) {
    next(err);
  }
}

async function returnBook(req, res, next) {
  try {
    const { loan_id } = req.params;
    const loanQ = `SELECT * FROM loans WHERE id=$1`;
    const { rows } = await db.query(loanQ, [loan_id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Préstamo no encontrado' });
    const loan = rows[0];
    if (loan.returned_at) return res.status(400).json({ error: 'Préstamo ya devuelto' });

    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      const retQ = `UPDATE loans SET returned_at = CURRENT_DATE WHERE id=$1 RETURNING *`;
      const retRes = await client.query(retQ, [loan_id]);
      const incQ = `UPDATE books SET copies_available = copies_available + 1 WHERE id=$1`;
      await client.query(incQ, [loan.book_id]);
      await client.query('COMMIT');
      res.json(retRes.rows[0]);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

  } catch (err) { next(err); }
}

async function activeLoans(req, res, next) {
  try {
    const { rows } = await db.query(`SELECT l.*, u.name as user_name, b.title as book_title
                                     FROM loans l
                                     JOIN users u ON u.id = l.user_id
                                     JOIN books b ON b.id = l.book_id
                                     WHERE l.returned_at IS NULL ORDER BY l.due_date`);
    res.json(rows);
  } catch (err) { next(err); }
}

async function overdueLoans(req, res, next) {
  try {
    const { rows } = await db.query(`SELECT l.*, u.name as user_name, b.title as book_title
                                     FROM loans l
                                     JOIN users u ON u.id = l.user_id
                                     JOIN books b ON b.id = l.book_id
                                     WHERE l.returned_at IS NULL AND l.due_date < CURRENT_DATE ORDER BY l.due_date`);
    res.json(rows);
  } catch (err) { next(err); }
}

async function historyByUser(req, res, next) {
  try {
    const { user_id } = req.params;
    const { rows } = await db.query(`SELECT l.*, b.title, b.author
                                     FROM loans l
                                     JOIN books b ON b.id = l.book_id
                                     WHERE l.user_id = $1 ORDER BY l.loan_date DESC`, [user_id]);
    res.json(rows);
  } catch (err) { next(err); }
}

module.exports = { createLoan, returnBook, activeLoans, overdueLoans, historyByUser };
