# Assignment 3 — Making It Interactive: Cart, Validation, and Live Data

**Course:** CSC336 Web Technologies · **Roll no.:** FA24-BCS-052

Same reference site as Assignment 2 (teenage engineering store — https://teenage.engineering/store).

## What was added

| Requirement | Where |
|---|---|
| Add to Cart + live header count | `public/cart.js` (shared cart), `public/script.js` (home), `public/product-page.js` (product page) |
| Cart page: quantity, remove, running total | `views/cart.ejs` (served at `/cart`, and `/cart.html` redirects to it), `public/cart-page.js` |
| Checkout form with regex validation | `public/cart-page.js` (`rules` object) |
| Product data loaded with Fetch API | `public/products.json`, loaded in `Cart.loadProducts()` and used by `public/script.js` |

## How it works

- **Products:** the product list lives in `public/products.json`. The home page `fetch`es it and builds the grid with `map`. The server reads the same file for product detail pages, so there is only one copy of the data.
- **Cart:** `Cart.items` is an in-memory array of `{ slug, qty }`. Every change is also saved to `localStorage`, so the cart survives moving between pages. Totals and counts are computed with `reduce`, rows with `map`, removal with `filter`.
- **Validation:** name, email, phone (Pakistani mobile numbers) and address are checked with regular expressions. Invalid fields show an error message and the order is not placed.

## Run it

```
npm install
npm start
```

Open http://localhost:3002
