const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { Q } = require('../config/rules');

const router = express.Router();

// Send the user back to the page the form was on (only a path on this site)
function redirectBack(req, res) {
  let target = '/';
  try {
    const url = new URL(req.get('Referrer'));
    if (!url.pathname.startsWith('//')) target = url.pathname + url.search;
  } catch (err) {
    // no Referrer header: go to the home page
  }
  res.redirect(target);
}

async function findProduct(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Product.findById(id);
}

// The most of one product a cart may hold: Q or the stock, whichever is smaller
function limitFor(product) {
  return Math.min(Q, product.stock);
}

function limitMessage(product) {
  const reason = product.stock < Q ? `only ${product.stock} in stock` : `the limit is ${Q} per product`;
  return `You can have at most ${limitFor(product)} of ${product.name} in your cart (${reason}).`;
}

// Add to cart
router.post('/add/:id', async (req, res) => {
  const product = await findProduct(req.params.id);
  // The card form sends no quantity, so it counts as 1
  const qty = Number(req.body?.qty ?? 1);

  if (!product) {
    req.flash('error', 'That product was not found.');
  } else if (product.stock < 1) {
    req.flash('error', `${product.name} is out of stock.`);
  } else if (!Number.isInteger(qty) || qty < 1) {
    req.flash('error', 'Quantity must be a whole number, 1 or more.');
  } else {
    const cart = req.session.cart || [];
    const item = cart.find((i) => i.productId === product.id);
    const newQty = (item ? item.qty : 0) + qty;

    if (newQty > limitFor(product)) {
      req.flash('error', `${limitMessage(product)} Nothing was added.`);
    } else {
      if (item) item.qty = newQty;
      else cart.push({ productId: product.id, qty });
      req.session.cart = cart;
      req.flash('success', `${product.name} added to cart`);
    }
  }

  redirectBack(req, res); // post/redirect/get
});

module.exports = router;
