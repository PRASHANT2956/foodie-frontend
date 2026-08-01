const app = require("./app");
const pool = require("./config/db");
const { port } = require("./config/env");

app.listen(port, async () => {
  console.log(`Foodie API server running on http://localhost:${port}`);
  try {
    await pool.query("SELECT 1");
    console.log("Database connection successful.");
  } catch (err) {
    console.warn("⚠️ Warning: MySQL database connection failed:", err.message);
    console.warn("Please check your XAMPP MySQL status and DB credentials in backend-node/.env");
  }
});

