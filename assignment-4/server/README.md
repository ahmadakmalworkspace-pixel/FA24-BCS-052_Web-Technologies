# Backend (`server/`)

## Database it expects

MongoDB 6 or newer, reachable at `mongodb://127.0.0.1:27017`. The server uses a database called `te-store` and creates these collections itself:

| Collection | Holds |
|---|---|
| `products` | the 8 store products (filled from `data/products.seed.json` when the collection is empty) |
| `users` | name, email, bcrypt `passwordHash` |
| `orders` | the user, the items with the price at purchase time, the total, and the customer details |

### Getting MongoDB

- **Local (Windows):** install MongoDB Community Server from https://www.mongodb.com/try/download/community and keep "Install MongoDB as a Service" ticked. It then runs on port 27017 with no further setup.
- **MongoDB Atlas (free cloud):** create a free cluster, add a database user, allow your IP, copy the connection string and put it in `.env` as `MONGODB_URI`.

## Settings

Copy `.env.example` to `.env` in this `server/` folder and change the values if needed:

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `3002` | port the website and API run on |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/te-store` | database connection string |
| `JWT_SECRET` | insecure development value | secret used to sign login tokens; set a long random string |
| `JWT_EXPIRES_IN` | `2h` | how long a login lasts |

## Commands

```
npm install
npm start
npm run seed
```

## API

| Method and URL | Auth | Success | Errors |
|---|---|---|---|
| `GET /api/products` | no | 200, array of products | |
| `GET /api/products/:id` (id or slug) | no | 200, one product | 404 |
| `POST /api/auth/register` | no | 201, `{ token, user }` | 400 invalid fields, 409 email already used |
| `POST /api/auth/login` | no | 200, `{ token, user }` | 400 missing fields, 401 wrong email or password |
| `GET /api/auth/me` | token | 200, `{ user }` | 401 |
| `POST /api/orders` | token | 201, `{ order }` | 400 invalid order, 401 |
| `GET /api/orders` | token | 200, the user's orders | 401 |

Any other `/api/...` URL returns a JSON 404.

### Authentication

Log in or register to get a token, then send it on protected routes:

```
Authorization: Bearer <token>
```

### Try it in Postman or Thunder Client

Register:

```
POST http://localhost:3002/api/auth/register
Content-Type: application/json

{ "name": "Ali Khan", "email": "ali@example.com", "password": "password123" }
```

Place an order (paste the token from the response above):

```
POST http://localhost:3002/api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [{ "product": "ep-133", "qty": 2 }],
  "customer": {
    "name": "Ali Khan",
    "email": "ali@example.com",
    "phone": "0300-1234567",
    "address": "House 12, Street 4, Lahore"
  }
}
```

The server looks up each product's price in the database and calculates the total itself, so a price sent by the browser is ignored.

## Folder layout

```
assignment-4/
  README.md
  server/
    server.js          starts Express, connects to MongoDB, mounts routes and pages
    seed.js            inserts the products
    validators.js      regular expressions shared by register and orders
    package.json
    config/            index.js reads .env
    data/              products.seed.json
    models/            Product, User, Order (Mongoose)
    routes/api/        products, auth, orders
    middlewares/       logger, apiAuth (JWT check), errors
    views/             layout.ejs, index.ejs, 404.ejs, partials/, shop/, auth/
    public/            css/, js/, images/
```

## Security notes

- Passwords are hashed with bcrypt (10 rounds). Only the hash is stored.
- Login failures return the same message for an unknown email and a wrong password.
- The token is kept in the browser's `localStorage`. That is fine for this course project, but a production site would prefer an httpOnly cookie.
