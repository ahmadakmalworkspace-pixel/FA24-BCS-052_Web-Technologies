const mongoose = require('mongoose');

const CATEGORIES = ['samplers', 'synths', 'recording', 'speakers'];

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, enum: CATEGORIES },
    image: { type: String },
    description: { type: String },
    stock: { type: Number, min: 0, default: 10 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
