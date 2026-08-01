<?php

declare(strict_types=1);

session_start();

function foodie_pdo(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host = getenv('FOODIE_DB_HOST') ?: '127.0.0.1';
    $name = getenv('FOODIE_DB_NAME') ?: 'foodie';
    $user = getenv('FOODIE_DB_USER') ?: 'root';
    $pass = getenv('FOODIE_DB_PASS') ?: '';
    $charset = 'utf8mb4';

    $dsn = "mysql:host={$host};dbname={$name};charset={$charset}";
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ];

    try {
        $pdo = new PDO($dsn, $user, $pass, $options);
    } catch (PDOException $exception) {
        http_response_code(500);
        header('Content-Type: text/plain; charset=utf-8');
        echo "Database connection failed.\n\n"
            . "Checklist:\n"
            . "1. Is MySQL running in XAMPP?\n"
            . "2. Does the '{$name}' database exist? (Import foodie/MYSQL/foodie.sql)\n"
            . "3. Are FOODIE_DB_USER / FOODIE_DB_PASS correct for host '{$host}'?\n\n"
            . "Details: " . $exception->getMessage();
        exit;
    }

    return $pdo;
}

function foodie_json(array $payload, int $statusCode = 200): void
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function foodie_redirect(string $path, array $query = []): void
{
    $target = $path;

    if ($query !== []) {
        $target .= (str_contains($target, '?') ? '&' : '?') . http_build_query($query);
    }

    header('Location: ' . $target);
    exit;
}

function foodie_post_string(string $key, int $maxLength = 255): string
{
    $value = trim((string) ($_POST[$key] ?? ''));

    if (mb_strlen($value) > $maxLength) {
        $value = mb_substr($value, 0, $maxLength);
    }

    return $value;
}

function foodie_current_user(): ?array
{
    if (empty($_SESSION['user_id'])) {
        return null;
    }

    try {
        $statement = foodie_pdo()->prepare('SELECT id, name, email, phone, role FROM users WHERE id = ? LIMIT 1');
        $statement->execute([(int) $_SESSION['user_id']]);
        $user = $statement->fetch();

        return $user ?: null;
    } catch (Throwable $exception) {
        return null;
    }
}

function foodie_require_login(): array
{
    $user = foodie_current_user();

    if ($user === null) {
        foodie_json(['success' => false, 'message' => 'Authentication required.'], 401);
    }

    return $user;
}

function foodie_menu_items(): array
{
    return [
        ['name' => 'Farm Villa Pizza', 'category' => 'pizza', 'price' => 195],
        ['name' => 'Mcveggie Burger', 'category' => 'burger', 'price' => 150],
        ['name' => 'Cheezy-7 Pizza', 'category' => 'pizza', 'price' => 235],
        ['name' => 'French Fries', 'category' => 'fries', 'price' => 95],
        ['name' => 'Pasta Alfredo', 'category' => 'pasta', 'price' => 180],
        ['name' => 'Paneer Burger', 'category' => 'burger', 'price' => 165],
    ];
}