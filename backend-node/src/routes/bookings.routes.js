const express = require("express");
const {
  createBooking,
  listMyBookings,
  listAllBookings,
  getBooking,
  updateBookingStatus,
} = require("../controllers/bookings.controller");
const { authenticate, optionalAuthenticate, authorizeRoles } = require("../middleware/auth");

const router = express.Router();

// FIX: Static routes must come BEFORE dynamic /:id routes.
// Previously GET /my was after GET /:id, so Express matched "my" as an id param,
// returning 404 or a DB error instead of the user's bookings.
router.post("/", optionalAuthenticate, createBooking);
router.get("/my", authenticate, listMyBookings);
router.get("/", authenticate, authorizeRoles("admin"), listAllBookings);
router.get("/:id", authenticate, getBooking);
router.patch("/:id/status", authenticate, authorizeRoles("admin"), updateBookingStatus);

module.exports = router;
