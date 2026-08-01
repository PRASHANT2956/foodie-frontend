const express = require("express");
const {
  createOrder,
  listMyOrders,
  listAllOrders,
  getOrder,
  updateOrderStatus,
} = require("../controllers/orders.controller");
const { authenticate, authorizeRoles } = require("../middleware/auth");

const router = express.Router();

router.use(authenticate);

// FIX: Static routes before dynamic /:id routes.
router.post("/", createOrder);
router.get("/my", listMyOrders);
router.get("/", authorizeRoles("admin"), listAllOrders);
router.get("/:id", getOrder);
router.patch("/:id/status", authorizeRoles("admin"), updateOrderStatus);

module.exports = router;
