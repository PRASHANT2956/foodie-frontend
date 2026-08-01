const express = require("express");
const { getDashboardStats } = require("../controllers/admin.controller");
const { authenticate, authorizeRoles } = require("../middleware/auth");

const router = express.Router();

router.use(authenticate, authorizeRoles("admin"));
router.get("/stats", getDashboardStats);

module.exports = router;
