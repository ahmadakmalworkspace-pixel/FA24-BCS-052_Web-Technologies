require("dotenv").config();

const config = {
  port: Number(process.env.PORT) || 3002,
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/te-store",
  jwtSecret: process.env.JWT_SECRET || "dev-only-secret-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "2h"
};

if (!process.env.JWT_SECRET) {
  console.warn("WARNING: JWT_SECRET is not set. Using an insecure development secret. Copy .env.example to .env.");
}

module.exports = config;
