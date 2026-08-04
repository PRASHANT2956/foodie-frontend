const express = require("express");
const { getDashboardStats } = require("../controllers/admin.controller");
const { authenticate, authorizeRoles } = require("../middleware/auth");
const pool = require("../config/db");

const router = express.Router();

router.use(authenticate, authorizeRoles("admin"));

router.get("/stats", getDashboardStats);

// All orders
router.get("/orders", async (req, res) => {
  try {
    const [orders] = await pool.query("SELECT * FROM orders ORDER BY created_at DESC");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// All bookings
router.get("/bookings", async (req, res) => {
  try {
    const [bookings] = await pool.query("SELECT * FROM bookings ORDER BY created_at DESC");
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// All users
router.get("/users", async (req, res) => {
  try {
    const [users] = await pool.query("SELECT id, name, email, phone, role, created_at FROM users ORDER BY created_at DESC");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add menu item
router.post("/menu", async (req, res) => {
  try {
    const { name, price, category, description, image_path } = req.body;
    const [result] = await pool.query(
      "INSERT INTO menu_items (name, price, category, description, image_path, is_available, is_active) VALUES (?, ?, ?, ?, ?, 1, 1)",
      [name, price, category, description, image_path]
    );
    res.json({ message: "Menu item added!", id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Edit menu item
router.put("/menu/:id", async (req, res) => {
  try {
    const { name, price, category, description, image_path } = req.body;
    await pool.query(
      "UPDATE menu_items SET name=?, price=?, category=?, description=?, image_path=? WHERE id=?",
      [name, price, category, description, image_path, req.params.id]
    );
    res.json({ message: "Menu item updated!" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete menu item
router.delete("/menu/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM menu_items WHERE id=?", [req.params.id]);
    res.json({ message: "Menu item deleted!" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;