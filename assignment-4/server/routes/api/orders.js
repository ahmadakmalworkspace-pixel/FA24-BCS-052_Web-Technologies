const express = require("express");
const mongoose = require("mongoose");
const Order = require("../../models/Order");
const Product = require("../../models/Product");
const requireAuth = require("../../middlewares/apiAuth");
const { checkFields } = require("../../validators");

const router = express.Router();
const MAX_QTY = 99;

router.use(requireAuth);

router.post("/", async (req, res) => {
  const errors = [];

  const { values: customer, errors: customerErrors } = checkFields(req.body?.customer, ["name", "email", "phone", "address"]);
  errors.push(...customerErrors);

  const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
  if (rawItems.length === 0 || rawItems.length > 50) {
    errors.push({ field: "items", message: "The order must contain between 1 and 50 items." });
  }

  const wanted = new Map();
  for (const item of rawItems) {
    const key = typeof item?.product === "string" ? item.product : "";
    const qty = item?.qty;
    if (!key || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
      errors.push({ field: "items", message: `Each item needs a product and a whole quantity from 1 to ${MAX_QTY}.` });
      break;
    }
    wanted.set(key, Math.min((wanted.get(key) || 0) + qty, MAX_QTY));
  }

  if (errors.length) return res.status(400).json({ error: "The order is not valid.", errors });

  const keys = [...wanted.keys()];
  const ids = keys.filter((k) => mongoose.isValidObjectId(k));
  const found = await Product.find({ $or: [{ _id: { $in: ids } }, { slug: { $in: keys } }] });

  const lines = [];
  for (const [key, qty] of wanted) {
    const product = found.find((p) => p.id === key || p.slug === key);
    if (!product) {
      return res.status(400).json({ error: `Unknown product: ${key}`, errors: [{ field: "items", message: `Unknown product: ${key}` }] });
    }
    lines.push({ product: product._id, slug: product.slug, name: product.name, price: product.price, qty });
  }

  const total = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const order = await Order.create({ user: req.user._id, items: lines, total, customer });

  res.status(201).json({ order });
});

router.get("/", async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

module.exports = router;
