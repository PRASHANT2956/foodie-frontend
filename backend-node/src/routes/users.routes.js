const express = require("express");
const { listUsers, getUser, updateUser, deleteUser, updateOwnProfile } = require("../controllers/users.controller");
const { authenticate, authorizeRoles } = require("../middleware/auth");

const router = express.Router();

// FIX: /profile must come before /:id (static before dynamic)
// Any logged-in user can update their own profile
router.put("/profile", authenticate, updateOwnProfile);

// Admin-only routes
router.use(authenticate, authorizeRoles("admin"));
router.get("/", listUsers);
router.get("/:id", getUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

module.exports = router;
