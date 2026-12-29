# Lab Final - teenage engineering store (Express + MongoDB)

- **Name:** Mian Ahmad Akmal
- **Roll number:** FA24-BCS-052

## Personal numbers

| Symbol | Formula | Value |
|---|---|---|
| N | last two digits of roll number | 52 |
| P | (N mod 5) + 8, products seeded | 10 |
| Q | (N mod 5) + 3, maximum quantity of one product in a cart | 5 |
| T | N x 100, free shipping from | Rs. 5200 |

## How to run

MongoDB must be running. Copy `.env.example` to `.env` and set:

| Variable | Meaning |
|---|---|
| PORT | server port (3000 if not set) |
| MONGO_URI | MongoDB connection string |
| SESSION_SECRET | secret used to sign the session cookie |

```
npm install
npm run seed
npm start
```

Then open http://localhost:3000

## Routes

| Method | URL | What it does |
|---|---|---|
| GET | / | Home page with all products |
| GET | /products/:id | Product page, or 404 "Product not found" |
| GET | /product | Navbar "Product" link, redirects to the first product |
| GET | /favicon.ico | Empty reply for the browser's icon request |
| GET | /cart | Cart page with totals and shipping |
| POST | /cart/add/:id | Add a product to the cart |
| POST | /cart/update/:id | Change a quantity (0 or less removes) |
| POST | /cart/remove/:id | Remove one product |
| POST | /cart/clear | Empty the cart |

Any other URL shows the 404 page. Server errors show the 500 page.

## Files changed (compared with the baseline commit)

| File | Change |
|---|---|
| index.html -> views/index.ejs | converted to EJS, products shown with a loop |
| product.html -> views/product.ejs | converted to EJS, shows one product from the database |
| style.css -> public/style.css | moved, added cart image and quantity input styles |
| images/ -> public/images/ | moved |
| public/images/no-image.svg | new, placeholder for products without a photo |
| public/bootstrap/ | new, local copy of Bootstrap 5.3.3 CSS and JS |
| views/partials/header.ejs | new, shared header, cart badge and flash messages |
| views/partials/footer.ejs | new, shared footer (shipping text now uses T) |
| views/cart.ejs, views/404.ejs, views/500.ejs | new pages |
| app.js | new, server setup, sessions and middleware |
| routes/shop.js, routes/cart.js | new routes |
| models/Product.js | new Mongoose model |
| config/db.js, config/rules.js | new, database connection and personal numbers |
| middleware/locals.js, middleware/requestLogger.js, middleware/errors.js | new custom middleware |
| seed.js | new, inserts 10 products |
| package.json, package-lock.json | new |
| .env.example, .gitignore | new |
| README.md | replaced with this file |
| FA24-BCS-052-final.pdf | new, submission report |
| Assignmen_2.pdf | removed from final/ so that it holds only one PDF |

## AI tools used

Claude (Anthropic)
