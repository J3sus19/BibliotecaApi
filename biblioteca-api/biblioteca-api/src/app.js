const express = require('express');
const app = express();
app.use(express.json());

const booksRoutes = require('./routes/books');
const usersRoutes = require('./routes/users');
const loansRoutes = require('./routes/loans');
const errorHandler = require('./middlewares/errorHandler');

app.use('/api/books', booksRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/loans', loansRoutes);

app.get('/', (req, res) => res.json({ ok: true, service: 'biblioteca-api' }));

app.use(errorHandler);

module.exports = app;
