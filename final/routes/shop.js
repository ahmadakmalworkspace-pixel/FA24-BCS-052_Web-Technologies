const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

function productNotFound(res) {
  res.status(404).render('404', {
    title: 'Product not found - teenage engineering',
    heading: 'Product not found',
    message: 'We could not find the product you asked for.'
  });
}

// Home page: every product from the database
router.get('/', async (req, res) => {
  const products = await Product.find().sort({ createdAt: 1, _id: 1 });
  res.render('index', { title: 'teenage engineering - Store', products });
});

// Product page
router.get('/products/:id', async (req, res) => {
  // An id like "abc" would make findById throw, so check it first
  if (!mongoose.isValidObjectId(req.params.id)) return productNotFound(res);

  const product = await Product.findById(req.params.id);
  if (!product) return productNotFound(res);

  res.render('product', { title: `${product.name} - teenage engineering`, product });
});

// The "Product" link in the navbar opens the first product
router.get('/product', async (req, res) => {
  const product = await Product.findOne().sort({ createdAt: 1, _id: 1 });
  if (!product) return productNotFound(res);
  res.redirect(`/products/${product._id}`);
});

module.exports = router;
