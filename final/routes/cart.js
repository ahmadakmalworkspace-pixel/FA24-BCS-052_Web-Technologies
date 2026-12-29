const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { Q, T, SHIPPING } = require('../config/rules');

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

// Money is rounded to 2 decimals to avoid results like 5199.999999
const round = (amount) => Math.round(amount * 100) / 100;

// Cart page
router.get('/', async (req, res) => {
  const cart = req.session.cart || [];

  // One query for all the products in the cart
  const products = await Product.find({ _id: { $in: cart.map((i) => i.productId) } });

  // Drop deleted or sold out products, and lower quantities if the stock went down
  let changed = false;
  const validCart = [];
  cart.forEach((item) => {
    const product = products.find((p) => p.id === item.productId);

    if (!product) {
      req.flash('error', 'A product in your cart is no longer available, so it was removed.');
      changed = true;
    } else if (limitFor(product) < 1) {
      req.flash('error', `${product.name} is out of stock, so it was removed.`);
      changed = true;
    } else {
      if (item.qty > limitFor(product)) {
        item.qty = limitFor(product);
        req.flash('error', `${limitMessage(product)} Your quantity was lowered.`);
        changed = true;
      }
      validCart.push(item);
    }
  });

  // Save the fixed cart and reload, so the messages and the cart count are correct
  if (changed) {
    req.session.cart = validCart;
    return res.redirect('/cart');
  }

  const items = cart.map((i) => {
    const product = products.find((p) => p.id === i.productId);
    return { product, qty: i.qty, lineTotal: round(product.price * i.qty) };
  });

  const subtotal = round(items.reduce((sum, i) => sum + i.lineTotal, 0));
  const shipping = subtotal >= T ? 0 : SHIPPING;
  const total = round(subtotal + shipping);

  res.render('cart', { title: 'Cart - teenage engineering', items, subtotal, shipping, total });
});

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

// Change the quantity of one product
router.post('/update/:id', async (req, res) => {
  const cart = req.session.cart || [];
  const item = cart.find((i) => i.productId === req.params.id);
  const input = String(req.body?.qty ?? '').trim();
  const qty = Number(input);

  if (!item) {
    req.flash('error', 'That product is not in your cart.');
  } else if (input === '' || !Number.isInteger(qty)) {
    req.flash('error', 'Quantity must be a whole number.');
  } else if (qty <= 0) {
    req.session.cart = cart.filter((i) => i !== item);
    req.flash('success', 'Item removed from cart');
  } else {
    const product = await findProduct(item.productId);

    if (!product) {
      req.session.cart = cart.filter((i) => i !== item);
      req.flash('error', 'That product is no longer available, so it was removed.');
    } else if (qty > limitFor(product)) {
      req.flash('error', `${limitMessage(product)} The quantity was not changed.`);
    } else {
      item.qty = qty;
      req.flash('success', 'Cart updated');
    }
  }

  res.redirect('/cart');
});

// Remove one product
router.post('/remove/:id', (req, res) => {
  const cart = req.session.cart || [];
  req.session.cart = cart.filter((i) => i.productId !== req.params.id);
  req.flash('success', 'Item removed from cart');
  res.redirect('/cart');
});

// Empty the whole cart
router.post('/clear', (req, res) => {
  req.session.cart = [];
  req.flash('success', 'Cart cleared');
  res.redirect('/cart');
});

module.exports = router;
