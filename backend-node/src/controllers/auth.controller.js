const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const { jwtSecret, jwtExpiresIn } = require("../config/env");
const { badRequest } = require("../utils/validation");

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, jwtSecret, {
    expiresIn: jwtExpiresIn,
  });
}

async function register(req, res, next) {
  try {
    const { name, phone, email, password } = req.body;

    if (!name || !email || !password) {
      throw badRequest("name, email and password are required.");
    }

    if (password.length < 6) {
      throw badRequest("Password must be at least 6 characters.");
    }

    const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      throw badRequest("Email is already registered.");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      "INSERT INTO users (name, phone, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, 'customer', NOW())",
      [name, phone || null, email, passwordHash]
    );

    const user = { id: result.insertId, name, phone: phone || null, email, role: "customer" };
    const token = signToken(user);
    return res.status(201).json({ message: "Registration successful.", token, user });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw badRequest("email and password are required.");
    }

    const [users] = await pool.query(
      "SELECT id, name, phone, email, password_hash, role FROM users WHERE email = ?",
      [email]
    );
    const user = users[0];

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const matched = await bcrypt.compare(password, user.password_hash);
    if (!matched) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = signToken(user);
    return res.json({
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function profile(req, res, next) {
  try {
    const [users] = await pool.query(
      "SELECT id, name, phone, email, role, created_at FROM users WHERE id = ?",
      [req.user.id]
    );
    const user = users[0];
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    return res.json(user);
  } catch (error) {
    return next(error);
  }
}

module.exports = { register, login, profile };
