const pool = require("../config/db");

async function getDashboardStats(req, res, next) {
  try {
    const [
      [usersCountRows],
      [usersByRoleRows],
      [productsRows],
      [ordersRows],
      [ordersByStatusRows],
      [bookingsRows],
      [bookingsByStatusRows],
      [revenueRows],
    ] = await Promise.all([
      pool.query("SELECT COUNT(*) AS total_users FROM users"),
      pool.query("SELECT role, COUNT(*) AS total FROM users GROUP BY role"),
      pool.query(
        "SELECT COUNT(*) AS total_products, SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) AS active_products FROM menu_items"
      ),
      pool.query("SELECT COUNT(*) AS total_orders FROM orders"),
      pool.query("SELECT status, COUNT(*) AS total FROM orders GROUP BY status"),
      pool.query("SELECT COUNT(*) AS total_bookings FROM bookings"),
      pool.query("SELECT status, COUNT(*) AS total FROM bookings GROUP BY status"),
      pool.query("SELECT COALESCE(SUM(total_amount), 0) AS total_revenue FROM orders"),
    ]);

    const usersByRole = usersByRoleRows.reduce((acc, row) => {
      acc[row.role] = row.total;
      return acc;
    }, {});

    const ordersByStatus = ordersByStatusRows.reduce((acc, row) => {
      acc[row.status] = row.total;
      return acc;
    }, {});

    const bookingsByStatus = bookingsByStatusRows.reduce((acc, row) => {
      acc[row.status] = row.total;
      return acc;
    }, {});

    return res.json({
      users: {
        total: usersCountRows[0].total_users,
        byRole: usersByRole,
      },
      products: {
        total: productsRows[0].total_products,
        active: productsRows[0].active_products || 0,
      },
      orders: {
        total: ordersRows[0].total_orders,
        byStatus: ordersByStatus,
      },
      bookings: {
        total: bookingsRows[0].total_bookings,
        byStatus: bookingsByStatus,
      },
      revenue: {
        total: revenueRows[0].total_revenue,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getDashboardStats };
