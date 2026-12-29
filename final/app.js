require('dotenv').config({ quiet: true });

const path = require('path');
const express = require('express');
const connectDB = require('./config/db');
const shopRoutes = require('./routes/shop');
const rules = require('./config/rules');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.locals.rules = rules; // lets the views read T and Q

// CSS, images and Bootstrap files
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', shopRoutes);

// These two must stay after all the routes
app.use(notFound);
app.use(errorHandler);

// Start listening only after the database is connected
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
