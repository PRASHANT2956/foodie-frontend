# Foodie Backend

This project uses a lightweight PHP + MySQL backend intended for XAMPP.

## Setup

1. Import [MYSQL/foodie.sql](../MYSQL/foodie.sql) into MySQL.
2. Make sure the database name is `foodie`.
3. If your MySQL credentials differ from XAMPP defaults, set these environment variables:
   - `FOODIE_DB_HOST`
   - `FOODIE_DB_NAME`
   - `FOODIE_DB_USER`
   - `FOODIE_DB_PASS`

## Endpoints

- `backend/login.php` - login form handler
- `backend/register.php` - sign up handler
- `backend/logout.php` - session logout
- `backend/auth_status.php` - session status for front-end checks
- `backend/booking.php` - table booking handler
- `backend/order.php` - cart checkout handler
- `backend/menu_items.php` - menu catalog JSON

## Notes

- Front-end pages remain HTML and post into the PHP backend.
- Cart checkout requires an authenticated session.
- Booking data and orders are stored in the MySQL database.
