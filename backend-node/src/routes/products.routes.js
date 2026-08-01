const express = require("express");
const {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/products.controller");
const { authenticate, authorizeRoles } = require("../middleware/auth");

const router = express.Router();

router.get("/", listProducts);
router.get("/:id", getProduct);
router.post("/", authenticate, authorizeRoles("admin"), createProduct);
router.put("/:id", authenticate, authorizeRoles("admin"), updateProduct);
router.delete("/:id", authenticate, authorizeRoles("admin"), deleteProduct);

module.exports = router;
