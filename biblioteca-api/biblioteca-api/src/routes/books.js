const express = require('express');
const router = express.Router();
const { createBook, listBooks } = require('../controllers/booksController');

router.post('/', createBook);
router.get('/', listBooks);

module.exports = router;
