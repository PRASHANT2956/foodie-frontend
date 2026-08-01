<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    foodie_redirect('../login.html');
}

$name = foodie_post_string('name', 120);
$phone = foodie_post_string('phone', 30);
$email = filter_var(foodie_post_string('email', 190), FILTER_VALIDATE_EMAIL);
$password = (string) ($_POST['password'] ?? '');
$confirmPassword = (string) ($_POST['confirm_password'] ?? '');

if ($name === '' || $email === false || strlen($password) < 6 || $password !== $confirmPassword) {
    foodie_redirect('../login.html', ['status' => 'invalid_signup']);
}

$check = foodie_pdo()->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
$check->execute([$email]);

if ($check->fetch()) {
    foodie_redirect('../login.html', ['status' => 'email_exists']);
}

$statement = foodie_pdo()->prepare('INSERT INTO users (name, phone, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, NOW())');
$statement->execute([
    $name,
    $phone !== '' ? $phone : null,
    $email,
    password_hash($password, PASSWORD_DEFAULT),
    'customer',
]);

$_SESSION['user_id'] = (int) foodie_pdo()->lastInsertId();
$_SESSION['user_email'] = $email;

foodie_redirect('../index.html', ['status' => 'signup_success']);
