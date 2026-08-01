<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    foodie_redirect('../login.html');
}

$email = filter_var(foodie_post_string('email', 190), FILTER_VALIDATE_EMAIL);
$password = (string) ($_POST['password'] ?? '');

if ($email === false || $password === '') {
    foodie_redirect('../login.html', ['status' => 'invalid_login']);
}

$statement = foodie_pdo()->prepare('SELECT id, password_hash FROM users WHERE email = ? LIMIT 1');
$statement->execute([$email]);
$user = $statement->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    foodie_redirect('../login.html', ['status' => 'invalid_login']);
}

$_SESSION['user_id'] = (int) $user['id'];
$_SESSION['user_email'] = $email;

foodie_redirect('../index.html', ['status' => 'login_success']);
