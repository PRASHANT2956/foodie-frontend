<?php
/**
 * booking.php
 * Handles the "Book A Table" form submission from book.html.
 * Saves each booking as a row in bookings.csv (created automatically,
 * one folder above this script's web root — adjust $csvFile if needed).
 * Redirects back to book.html with a status flag the page already reads.
 */

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: ../book.html?status=invalid_booking');
    exit;
}

// --- Collect + sanitize input -------------------------------------------
$name         = trim($_POST['name'] ?? '');
$phone        = trim($_POST['phone'] ?? '');
$email        = trim($_POST['email'] ?? '');
$persons      = trim($_POST['persons'] ?? '');
$booking_date = trim($_POST['booking_date'] ?? '');
$booking_time = trim($_POST['booking_time'] ?? '');
$notes        = trim($_POST['notes'] ?? '');

// --- Validate -------------------------------------------------------------
$errors = [];

if ($name === '') {
    $errors[] = 'name';
}
if ($phone === '' || !preg_match('/^[0-9+\-\s()]{7,20}$/', $phone)) {
    $errors[] = 'phone';
}
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'email';
}
if ($persons === '' || !ctype_digit((string)$persons) || (int)$persons < 2 || (int)$persons > 12) {
    $errors[] = 'persons';
}
if ($booking_date === '' || !DateTime::createFromFormat('Y-m-d', $booking_date)) {
    $errors[] = 'booking_date';
}
if ($booking_time === '' || !DateTime::createFromFormat('H:i', $booking_time)) {
    $errors[] = 'booking_time';
}

if (!empty($errors)) {
    header('Location: ../book.html?status=invalid_booking');
    exit;
}

// --- Save to CSV ------------------------------------------------------
$csvFile = __DIR__ . '/bookings.csv';
$isNewFile = !file_exists($csvFile);

$fp = fopen($csvFile, 'a');
if ($fp === false) {
    // Could not open/create the file (permissions issue, etc.)
    header('Location: ../book.html?status=invalid_booking');
    exit;
}

// Generate a unique booking reference number, e.g. BK-20260722-4821
$bookingNumber = 'BK-' . date('Ymd') . '-' . str_pad((string) random_int(0, 9999), 4, '0', STR_PAD_LEFT);

// Lock the file while writing so concurrent submissions don't clobber each other
if (flock($fp, LOCK_EX)) {
    if ($isNewFile) {
        fputcsv($fp, ['Booking Number', 'Submitted At', 'Name', 'Phone', 'Email', 'Persons', 'Date', 'Time', 'Notes']);
    }

    fputcsv($fp, [
        $bookingNumber,
        date('Y-m-d H:i:s'),
        $name,
        $phone,
        $email,
        $persons,
        $booking_date,
        $booking_time,
        $notes,
    ]);

    flock($fp, LOCK_UN);
}
fclose($fp);

// --- Redirect back with success flag + booking number ----------------------
header('Location: ../book.html?status=booking_success&booking_number=' . urlencode($bookingNumber));
exit;