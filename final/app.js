require('dotenv').config({ quiet: true });

const path = require('path');
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const connectDB = require('./config/db');
const shopRoutes = require('./routes/shop');
const cartRoutes = require('./routes/cart');
const setLocals = require('./middleware/locals');
const requestLogger = require('./middleware/requestLogger');
const rules = require('./config/rules');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.SESSION_SECRET) {
  console.error('SESSION_SECRET is missing. Copy .env.example to .env and set it.');
  process.exit(1);
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.locals.rules = rules; // lets the views read T and Q
// Defaults, so the header can still render if an error happens early
app.locals.flash = { success: [], error: [] };
app.locals.cartCount = 0;

// First, so that every request is timed and logged
app.use(requestLogger);

// CSS, images and Bootstrap files
app.use(express.static(path.join(__dirname, 'public')));

// Stops the browser's icon request from using up a flash message
app.get('/favicon.ico', (req, res) => res.sendStatus(204));

// Reads the form fields into req.body
app.use(express.urlencoded({ extended: false }));

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 1000 // one hour
  }
}));
app.use(flash());
app.use(setLocals);

app.use('/', shopRoutes);
app.use('/cart', cartRoutes);

// These two must stay after all the routes
app.use(notFound);
app.use(errorHandler);

// Start listening only after the database is connected
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
