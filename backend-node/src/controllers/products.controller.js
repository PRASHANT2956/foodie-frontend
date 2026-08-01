const pool = require("../config/db");
const { badRequest, toPositiveInt } = require("../utils/validation");

async function listProducts(req, res, next) {
  try {
    const includeInactive = req.query.includeInactive === "true";
    const sql = includeInactive
      ? "SELECT id, name, category, description, price, image_path, is_active, created_at, updated_at FROM menu_items ORDER BY id DESC"
      : "SELECT id, name, category, description, price, image_path, is_active, created_at, updated_at FROM menu_items WHERE is_active = 1 ORDER BY id DESC";
    const [rows] = await pool.query(sql);
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

async function getProduct(req, res, next) {
  try {
    const productId = toPositiveInt(req.params.id);
    if (!productId) {
      throw badRequest("Invalid product id.");
    }

    const [rows] = await pool.query(
      "SELECT id, name, category, description, price, image_path, is_active, created_at, updated_at FROM menu_items WHERE id = ?",
      [productId]
    );
    const item = rows[0];
    if (!item) {
      return res.status(404).json({ message: "Product not found." });
    }
    return res.json(item);
  } catch (error) {
    return next(error);
  }
}

async function createProduct(req, res, next) {
  try {
    const { name, category, description, price, image_path, is_active } = req.body;
    if (!name || !category || typeof price !== "number") {
      throw badRequest("name, category and numeric price are required.");
    }
    if (!Number.isInteger(price) || price <= 0) {
      throw badRequest("price must be a positive integer.");
    }

    const [result] = await pool.query(
      "INSERT INTO menu_items (name, category, description, price, image_path, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())",
      [name, category, description || null, price, image_path || null, is_active === false ? 0 : 1]
    );

    return res.status(201).json({ message: "Product created successfully.", id: result.insertId });
  } catch (error) {
    return next(error);
  }
}

async function updateProduct(req, res, next) {
  try {
    const productId = toPositiveInt(req.params.id);
    if (!productId) {
      throw badRequest("Invalid product id.");
    }

    const { name, category, description, price, image_path, is_active } = req.body;
    if (!name || !category || typeof price !== "number") {
      throw badRequest("name, category and numeric price are required.");
    }
    if (!Number.isInteger(price) || price <= 0) {
      throw badRequest("price must be a positive integer.");
    }

    const [result] = await pool.query(
      "UPDATE menu_items SET name = ?, category = ?, description = ?, price = ?, image_path = ?, is_active = ?, updated_at = NOW() WHERE id = ?",
      [name, category, description || null, price, image_path || null, is_active === false ? 0 : 1, productId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Product not found." });
    }

    return res.json({ message: "Product updated successfully." });
  } catch (error) {
    return next(error);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const productId = toPositiveInt(req.params.id);
    if (!productId) {
      throw badRequest("Invalid product id.");
    }

    const [result] = await pool.query("DELETE FROM menu_items WHERE id = ?", [productId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Product not found." });
    }
    return res.json({ message: "Product deleted successfully." });
  } catch (error) {
    return next(error);
  }
}

module.exports = { listProducts, getProduct, createProduct, updateProduct, deleteProduct };
