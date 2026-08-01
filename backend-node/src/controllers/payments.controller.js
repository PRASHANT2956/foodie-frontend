const crypto = require("crypto");
const Razorpay = require("razorpay");
const pool = require("../config/db");
const { razorpay } = require("../config/env");
const { badRequest, toPositiveInt } = require("../utils/validation");

function createServerError(message) {
  const error = new Error(message);
  error.status = 500;
  return error;
}

function getRazorpayClient() {
  if (!razorpay.keyId || !razorpay.keySecret) {
    throw createServerError("Razorpay credentials are not configured.");
  }

  return new Razorpay({
    key_id: razorpay.keyId,
    key_secret: razorpay.keySecret,
  });
}

async function fetchOrderForUser(orderId, user) {
  const [orders] = await pool.query(
    "SELECT id, user_id, total_amount, status FROM orders WHERE id = ?",
    [orderId]
  );
  const order = orders[0];

  if (!order) {
    return { error: { status: 404, message: "Order not found." } };
  }

  const isOwner = order.user_id === user.id;
  if (!isOwner && user.role !== "admin") {
    return { error: { status: 403, message: "You are not allowed to access this order." } };
  }

  return { order };
}

async function createRazorpayOrder(req, res, next) {
  try {
    const orderId = toPositiveInt(req.body.order_id);
    if (!orderId) {
      throw badRequest("Valid order_id is required.");
    }

    const { order, error } = await fetchOrderForUser(orderId, req.user);
    if (error) {
      return res.status(error.status).json({ message: error.message });
    }

    if (order.status === "cancelled") {
      throw badRequest("Cancelled orders cannot be paid.");
    }

    const client = getRazorpayClient();
    const razorpayOrder = await client.orders.create({
      amount: order.total_amount * 100,
      currency: "INR",
      receipt: `fd_${order.id}_${Date.now()}`,
      notes: {
        app_order_id: String(order.id),
        app_user_id: String(req.user.id),
      },
    });

    return res.status(201).json({
      message: "Razorpay order created.",
      payment: {
        key_id: razorpay.keyId,
        app_order_id: order.id,
        razorpay_order_id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function verifyRazorpayPayment(req, res, next) {
  try {
    const orderId = toPositiveInt(req.body.order_id);
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      throw badRequest(
        "order_id, razorpay_order_id, razorpay_payment_id and razorpay_signature are required."
      );
    }

    const { order, error } = await fetchOrderForUser(orderId, req.user);
    if (error) {
      return res.status(error.status).json({ message: error.message });
    }

    if (order.status === "cancelled") {
      throw badRequest("Cancelled orders cannot be paid.");
    }

    if (!razorpay.keySecret) {
      throw createServerError("Razorpay credentials are not configured.");
    }

    const payload = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", razorpay.keySecret)
      .update(payload)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Invalid payment signature." });
    }

    if (order.status === "placed") {
      await pool.query("UPDATE orders SET status = 'preparing' WHERE id = ?", [order.id]);
    }

    return res.json({
      message: "Payment verified successfully.",
      order: {
        id: order.id,
        status: order.status === "placed" ? "preparing" : order.status,
      },
      payment: {
        razorpay_order_id,
        razorpay_payment_id,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { createRazorpayOrder, verifyRazorpayPayment };
