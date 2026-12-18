const express = require("express");
const mongoose = require("mongoose");
const Product = require("../../models/Product");

const router = express.Router();

router.get("/", async (req, res) => {
  const products = await Product.find().sort({ createdAt: 1, name: 1 });
  res.json(products);
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  const filter = mongoose.isValidObjectId(id) ? { $or: [{ _id: id }, { slug: id }] } : { slug: id };
  const product = await Product.findOne(filter);
  if (!product) return res.status(404).json({ error: "Product not found." });
  res.json(product);
});

module.exports = router;
