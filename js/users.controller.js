const pool = require("../config/db");
const { badRequest, toPositiveInt } = require("../utils/validation");

async function listUsers(req, res, next) {
  try {
    const [users] = await pool.query(
      "SELECT id, name, phone, email, role, created_at, updated_at FROM users ORDER BY id DESC"
    );
    return res.json(users);
  } catch (error) {
    return next(error);
  }
}

async function getUser(req, res, next) {
  try {
    const userId = toPositiveInt(req.params.id);
    if (!userId) throw badRequest("Invalid user id.");
    const [users] = await pool.query(
      "SELECT id, name, phone, email, role, created_at, updated_at FROM users WHERE id = ?",
      [userId]
    );
    const user = users[0];
    if (!user) return res.status(404).json({ message: "User not found." });
    return res.json(user);
  } catch (error) {
    return next(error);
  }
}

async function updateUser(req, res, next) {
  try {
    const userId = toPositiveInt(req.params.id);
    if (!userId) throw badRequest("Invalid user id.");
    const { name, phone, role } = req.body;
    if (!name || !role) throw badRequest("name and role are required.");
    if (!["customer", "admin"].includes(role)) throw badRequest("role must be customer or admin.");
    const [result] = await pool.query(
      "UPDATE users SET name = ?, phone = ?, role = ?, updated_at = NOW() WHERE id = ?",
      [name, phone || null, role, userId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: "User not found." });
    return res.json({ message: "User updated successfully." });
  } catch (error) {
    return next(error);
  }
}

async function deleteUser(req, res, next) {
  try {
    const userId = toPositiveInt(req.params.id);
    if (!userId) throw badRequest("Invalid user id.");
    const [result] = await pool.query("DELETE FROM users WHERE id = ?", [userId]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "User not found." });
    return res.json({ message: "User deleted successfully." });
  } catch (error) {
    return next(error);
  }
}

// NEW: Any logged-in user can update their own name and phone
async function updateOwnProfile(req, res, next) {
  try {
    const { name, phone } = req.body;
    if (!name || name.trim() === "") throw badRequest("name is required.");
    const [result] = await pool.query(
      "UPDATE users SET name = ?, phone = ?, updated_at = NOW() WHERE id = ?",
      [name.trim(), phone ? phone.trim() : null, req.user.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: "User not found." });
    const [users] = await pool.query(
      "SELECT id, name, phone, email, role FROM users WHERE id = ?",
      [req.user.id]
    );
    return res.json({ message: "Profile updated successfully.", user: users[0] });
  } catch (error) {
    return next(error);
  }
}

module.exports = { listUsers, getUser, updateUser, deleteUser, updateOwnProfile };
