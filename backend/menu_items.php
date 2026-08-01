<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

try {
    $statement = foodie_pdo()->query('SELECT id, name, category, description, price, image_path FROM menu_items ORDER BY category, name');
    $items = $statement->fetchAll();
} catch (Throwable $exception) {
    $items = [];
}

if ($items === []) {
    $items = foodie_menu_items();
}

foodie_json([
    'success' => true,
    'items' => $items,
]);
