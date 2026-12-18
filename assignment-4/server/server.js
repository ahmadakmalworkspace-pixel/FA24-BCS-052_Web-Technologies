const path = require("path");
const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const mongoose = require("mongoose");

const config = require("./config");
const requestLogger = require("./middlewares/logger");
const { apiNotFound, errorHandler } = require("./middlewares/errors");
const { seedIfEmpty } = require("./seed");
const Product = require("./models/Product");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(expressLayouts);
app.set("layout", "layout");

app.use(requestLogger);
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.use("/api/products", require("./routes/api/products"));
app.use("/api/auth", require("./routes/api/auth"));
app.use("/api/orders", require("./routes/api/orders"));
app.use(apiNotFound);

app.get("/", (req, res) => {
  res.render("index", { title: "teenage engineering - Store", pageScript: "/js/script.js" });
});

app.get("/cart", (req, res) => {
  res.render("shop/cart", { title: "Your cart - teenage engineering", pageScript: "/js/cart-page.js" });
});
app.get("/cart.html", (req, res) => res.redirect("/cart"));

app.get("/login", (req, res) => {
  res.render("auth/login", { title: "Log in - teenage engineering", pageScript: "/js/auth-page.js" });
});

app.get("/register", (req, res) => {
  res.render("auth/register", { title: "Create account - teenage engineering", pageScript: "/js/auth-page.js" });
});

app.get("/products/:slug", async (req, res, next) => {
  const exists = await Product.exists({ slug: req.params.slug });
  if (!exists) return next();
  res.render("shop/product", {
    title: "Product - teenage engineering",
    slug: req.params.slug,
    pageScript: "/js/product-page.js"
  });
});

app.use((req, res) => {
  res.status(404).render("404", { title: "Page not found - teenage engineering" });
});
app.use(errorHandler);

async function start() {
  try {
    await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log(`Connected to MongoDB: ${config.mongoUri}`);
    await seedIfEmpty();
  } catch (err) {
    console.error(`\nCould not connect to MongoDB at ${config.mongoUri}`);
    console.error(`Reason: ${err.message}`);
    console.error("Start MongoDB first (see server/README.md), then run npm start again.\n");
    process.exit(1);
  }

  app.listen(config.port, () => {
    console.log(`Store running on http://localhost:${config.port}`);
  });
}

if (require.main === module) start();

module.exports = app;
