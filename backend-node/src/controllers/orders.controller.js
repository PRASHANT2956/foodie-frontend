const pool = require("../config/db");
const { badRequest, toPositiveInt } = require("../utils/validation");

// FIX: Tax and delivery are calculated server-side.
// Previously these were accepted from the client body, meaning a user
// could send tax:0, delivery_charges:0 and underpay.
const TAX_RATE = 0.05;          // 5%
const FREE_DELIVERY_THRESHOLD = 500;
const DELIVERY_CHARGE = 50;

function calculateTotals(items) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const delivery_charges = subtotal > FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
  const total_amount = subtotal + tax + delivery_charges;
  return { subtotal, tax, delivery_charges, total_amount };
}

function validateOrderItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw badRequest("items must be a non-empty array.");
  }

  for (const item of items) {
    const quantity = Number(item.quantity);
    if (
      !item.item_name ||
      !Number.isInteger(item.price) ||
      item.price <= 0 ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      throw badRequest(
        "Each item must include item_name, a positive integer price, and a positive integer quantity."
      );
    }
  }
}

async function createOrder(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const { items } = req.body;
    validateOrderItems(items);

    const { subtotal, tax, delivery_charges, total_amount } = calculateTotals(items);

    await connection.beginTransaction();
    const [orderResult] = await connection.query(
      "INSERT INTO orders (user_id, subtotal, tax, delivery_charges, total_amount, status, created_at) VALUES (?, ?, ?, ?, ?, 'placed', NOW())",
      [req.user.id, subtotal, tax, delivery_charges, total_amount]
    );

    const orderId = orderResult.insertId;
    for (const item of items) {
      const lineTotal = item.price * item.quantity;
      await connection.query(
        "INSERT INTO order_items (order_id, item_name, price, quantity, line_total) VALUES (?, ?, ?, ?, ?)",
        [orderId, item.item_name, item.price, item.quantity, lineTotal]
      );
    }

    await connection.commit();
    return res.status(201).json({
      message: "Order created successfully.",
      order: {
        id: orderId,
        user_id: req.user.id,
        subtotal,
        tax,
        delivery_charges,
        total_amount,
        status: "placed",
      },
    });
  } catch (error) {
    await connection.rollback();
    return next(error);
  } finally {
    connection.release();
  }
}

async function listMyOrders(req, res, next) {
  try {
    const [orders] = await pool.query(
      "SELECT id, user_id, subtotal, tax, delivery_charges, total_amount, status, created_at FROM orders WHERE user_id = ? ORDER BY id DESC",
      [req.user.id]
    );
    return res.json(orders);
  } catch (error) {
    return next(error);
  }
}

async function listAllOrders(req, res, next) {
  try {
    const [orders] = await pool.query(
      "SELECT id, user_id, subtotal, tax, delivery_charges, total_amount, status, created_at FROM orders ORDER BY id DESC"
    );
    return res.json(orders);
  } catch (error) {
    return next(error);
  }
}

async function getOrder(req, res, next) {
  try {
    const orderId = toPositiveInt(req.params.id);
    if (!orderId) {
      throw badRequest("Invalid order id.");
    }

    const [orders] = await pool.query(
      "SELECT id, user_id, subtotal, tax, delivery_charges, total_amount, status, created_at FROM orders WHERE id = ?",
      [orderId]
    );
    const order = orders[0];
    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    if (order.user_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "You are not allowed to view this order." });
    }

    const [items] = await pool.query(
      "SELECT id, item_name, price, quantity, line_total FROM order_items WHERE order_id = ? ORDER BY id ASC",
      [orderId]
    );

    return res.json({ ...order, items });
  } catch (error) {
    return next(error);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const orderId = toPositiveInt(req.params.id);
    if (!orderId) {
      throw badRequest("Invalid order id.");
    }

    const { status } = req.body;
    const allowed = ["placed", "preparing", "dispatched", "delivered", "cancelled"];
    if (!allowed.includes(status)) {
      throw badRequest(`status must be one of: ${allowed.join(", ")}`);
    }

    const [result] = await pool.query("UPDATE orders SET status = ? WHERE id = ?", [status, orderId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Order not found." });
    }
    return res.json({ message: "Order status updated successfully." });
  } catch (error) {
    return next(error);
  }
}

module.exports = { createOrder, listMyOrders, listAllOrders, getOrder, updateOrderStatus };
