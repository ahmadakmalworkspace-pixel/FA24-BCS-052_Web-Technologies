# Assignment 4 — A Real Backend: API, Database, and Login

**Course:** CSC336 Web Technologies · **Roll no.:** FA24-BCS-052

Same reference site as Assignment 2 (teenage engineering store — https://teenage.engineering/store).

## Stack

Node.js + Express 5, MongoDB with Mongoose, JWT login with bcrypt password hashing, and the plain-JavaScript EJS frontend from Assignment 3.

## What was added

| Requirement | Where |
|---|---|
| `GET /api/products`, `GET /api/products/:id` | `server/routes/api/products.js` |
| `POST /api/auth/register`, `POST /api/auth/login` (bcrypt hashes, JWT tokens) | `server/routes/api/auth.js`, `server/models/User.js` |
| Protected route (token required) | `server/middlewares/apiAuth.js`, used by `server/routes/api/orders.js` and `GET /api/auth/me` |
| `POST /api/orders` tied to the logged-in user | `server/routes/api/orders.js`, `server/models/Order.js` |
| Status codes 200, 201, 400, 401, 404, 409, 500 | all routes, `server/middleware/errors.js` |
| Custom middleware | `server/middlewares/logger.js`, `apiAuth.js`, `errors.js` |
| Frontend calls the API with `fetch` | `server/public/js/cart.js`, `auth.js` (`api()` helper), `product-page.js`, `cart-page.js`, `auth-page.js` |
| Login and register pages | `server/views/auth/login.ejs`, `server/views/auth/register.ejs`, `server/public/js/auth-page.js` |

## Run it

1. Start MongoDB (see `server/README.md`).
2. In a terminal:

```
cd server
npm install
npm start
```

3. Open http://localhost:3002

The products are inserted into MongoDB automatically the first time the server starts. `npm run seed` resets them.

More detail on the database, the environment variables and every API route is in `server/README.md`.
