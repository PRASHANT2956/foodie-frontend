const dotenv = require("dotenv");

dotenv.config();

// FIX: Crash loudly if JWT_SECRET is missing rather than silently using
// a hardcoded fallback. A missing secret in production would let anyone
// forge tokens — better to fail fast and make the misconfiguration obvious.
const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.trim() === "") {
  console.error("FATAL: JWT_SECRET is not set in your .env file.");
  console.error("Copy .env.example to .env and fill in a strong random secret.");
  process.exit(1);
}

module.exports = {
  port: Number(process.env.PORT || 5000),
  db: {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "foodie",
  },
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || "",
    keySecret: process.env.RAZORPAY_KEY_SECRET || "",
  },
};
