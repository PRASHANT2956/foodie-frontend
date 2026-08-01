const pool = require("../config/db");
const { badRequest, toPositiveInt } = require("../utils/validation");

function validateBookingPayload(body) {
  const { name, phone, email, persons, booking_date, booking_time, notes } = body;
  const personsInt = Number(persons);

  if (!name || !phone || !email || !booking_date || !booking_time) {
    throw badRequest("name, phone, email, booking_date and booking_time are required.");
  }
  if (!Number.isInteger(personsInt) || personsInt <= 0) {
    throw badRequest("persons must be a positive integer.");
  }

  return {
    name,
    phone,
    email,
    persons: personsInt,
    booking_date,
    booking_time,
    notes: notes || null,
  };
}

async function createBooking(req, res, next) {
  try {
    const payload = validateBookingPayload(req.body);
    const userId = req.user ? req.user.id : null;

    const [result] = await pool.query(
      "INSERT INTO bookings (user_id, name, phone, email, persons, booking_date, booking_time, notes, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', NOW())",
      [
        userId,
        payload.name,
        payload.phone,
        payload.email,
        payload.persons,
        payload.booking_date,
        payload.booking_time,
        payload.notes,
      ]
    );

    return res.status(201).json({
      message: "Booking created successfully.",
      booking: {
        id: result.insertId,
        user_id: userId,
        ...payload,
        status: "pending",
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function listMyBookings(req, res, next) {
  try {
    const [rows] = await pool.query(
      "SELECT id, user_id, name, phone, email, persons, booking_date, booking_time, notes, status, created_at FROM bookings WHERE user_id = ? ORDER BY id DESC",
      [req.user.id]
    );
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

async function listAllBookings(req, res, next) {
  try {
    const [rows] = await pool.query(
      "SELECT id, user_id, name, phone, email, persons, booking_date, booking_time, notes, status, created_at FROM bookings ORDER BY id DESC"
    );
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

async function getBooking(req, res, next) {
  try {
    const bookingId = toPositiveInt(req.params.id);
    if (!bookingId) {
      throw badRequest("Invalid booking id.");
    }

    const [rows] = await pool.query(
      "SELECT id, user_id, name, phone, email, persons, booking_date, booking_time, notes, status, created_at FROM bookings WHERE id = ?",
      [bookingId]
    );
    const booking = rows[0];
    if (!booking) {
      return res.status(404).json({ message: "Booking not found." });
    }

    if (req.user.role !== "admin") {
      const isOwner = booking.user_id === req.user.id;
      if (!isOwner) {
        return res.status(403).json({ message: "You are not allowed to view this booking." });
      }
    }

    return res.json(booking);
  } catch (error) {
    return next(error);
  }
}

async function updateBookingStatus(req, res, next) {
  try {
    const bookingId = toPositiveInt(req.params.id);
    if (!bookingId) {
      throw badRequest("Invalid booking id.");
    }

    const { status } = req.body;
    const allowed = ["pending", "confirmed", "completed", "cancelled"];
    if (!allowed.includes(status)) {
      throw badRequest(`status must be one of: ${allowed.join(", ")}`);
    }

    const [result] = await pool.query("UPDATE bookings SET status = ? WHERE id = ?", [status, bookingId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Booking not found." });
    }

    return res.json({ message: "Booking status updated successfully." });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createBooking,
  listMyBookings,
  listAllBookings,
  getBooking,
  updateBookingStatus,
};
