const mongoose = require('mongoose');

// Connects to MongoDB. If it fails, print why and stop the process.
async function connectDB() {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is missing. Copy .env.example to .env and set it.');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('Could not connect to MongoDB. Is the server running?');
    console.error(err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
