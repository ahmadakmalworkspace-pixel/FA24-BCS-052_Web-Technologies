const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true },
    image: { type: String, required: true },
    description: { type: [String], default: [] },
    details: { type: [String], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
