const express = require("express");
const { createRazorpayOrder, verifyRazorpayPayment } = require("../controllers/payments.controller");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.use(authenticate);
router.post("/razorpay/order", createRazorpayOrder);
router.post("/razorpay/verify", verifyRazorpayPayment);

module.exports = router;
