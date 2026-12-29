const express = require('express');

const router = express.Router();

// Home page
router.get('/', (req, res) => {
  res.render('index', { title: 'teenage engineering - Store' });
});

// Product page
router.get('/products/:id', (req, res) => {
  res.render('product', { title: 'EP-133 K.O. II - teenage engineering' });
});

// The "Product" link in the navbar
router.get('/product', (req, res) => {
  res.redirect('/products/ep-133');
});

module.exports = router;
