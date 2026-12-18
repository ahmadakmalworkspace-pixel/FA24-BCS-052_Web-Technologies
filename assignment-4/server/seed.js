const mongoose = require("mongoose");
const config = require("./config");
const Product = require("./models/Product");
const seedData = require("./data/products.seed.json");

async function seedIfEmpty() {
  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany(seedData);
    console.log(`Seeded ${seedData.length} products into MongoDB.`);
  }
}

async function reseed() {
  await Product.deleteMany({});
  await Product.insertMany(seedData);
  console.log(`Re-seeded ${seedData.length} products.`);
}

module.exports = { seedIfEmpty };

if (require.main === module) {
  mongoose
    .connect(config.mongoUri)
    .then(reseed)
    .then(() => mongoose.disconnect())
    .catch((err) => {
      console.error("Seeding failed:", err.message);
      process.exit(1);
    });
}
