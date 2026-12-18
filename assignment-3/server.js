const express = require("express");
const expressLayouts = require("express-ejs-layouts");
// Single source of truth for product data: public/products.json.
// The browser fetches it for the home page; the server reads it for product pages.
const products = require("./public/products.json");

const app = express();
app.set("view engine", "ejs");
app.set("views", "./views");
app.use(expressLayouts);
app.set("layout", "layout"); // views/layout.ejs is the shared shell for every page
app.use(express.static("public")); // serves /style.css, /*.js, /products.json and /images/...
app.use(express.urlencoded({ extended: true })); // parses an HTML <form> POST body into req.body

// Home page: the product grid is built in the browser from /products.json (fetch)
app.get("/", (req, res) => {
  res.render("index", {
    title: "teenage engineering - Store",
    pageScript: "/script.js"
  });
});

// Cart page: rows, totals and checkout validation are all done in the browser
app.get("/cart", (req, res) => {
  res.render("cart", {
    title: "Your cart - teenage engineering",
    pageScript: "/cart-page.js"
  });
});
app.get("/cart.html", (req, res) => res.redirect("/cart")); // the assignment calls it cart.html

// One route serves every product page
app.get("/products/:slug", (req, res, next) => {
  const product = products.find((p) => p.slug === req.params.slug);
  if (!product) return next(); // falls through to the 404 below
  res.render("product", {
    title: `${product.name} - teenage engineering`,
    product,
    pageScript: "/product-page.js"
  });
});

// Anything else
app.use((req, res) => {
  res.status(404).render("404", { title: "Page not found - teenage engineering" });
});

const PORT = 3002;
app.listen(PORT, () => {
  console.log(`EJS Tasks app listening on http://localhost:${PORT}`);
});
