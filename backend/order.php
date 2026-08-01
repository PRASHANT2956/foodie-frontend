<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    foodie_json(['success' => false, 'message' => 'Invalid request method.'], 405);
}

$user = foodie_require_login();

$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
$payload = [];

if (str_contains($contentType, 'application/json')) {
    $payload = json_decode((string) file_get_contents('php://input'), true) ?: [];
} else {
    $payload = $_POST;
    if (!empty($payload['cart']) && is_string($payload['cart'])) {
        $decoded = json_decode($payload['cart'], true);
        if (is_array($decoded)) {
            $payload['cart'] = $decoded;
        }
    }
}

$cart = $payload['cart'] ?? [];

if (!is_array($cart) || $cart === []) {
    foodie_json(['success' => false, 'message' => 'Cart is empty.'], 422);
}

$normalizedItems = [];
$subtotal = 0;

foreach ($cart as $item) {
    $name = trim((string) ($item['name'] ?? ''));
    $price = (int) ($item['price'] ?? 0);
    $quantity = max(1, (int) ($item['quantity'] ?? 1));

    if ($name === '' || $price <= 0) {
        continue;
    }

    $lineTotal = $price * $quantity;
    $subtotal += $lineTotal;
    $normalizedItems[] = [
        'name' => $name,
        'price' => $price,
        'quantity' => $quantity,
        'line_total' => $lineTotal,
    ];
}

if ($normalizedItems === []) {
    foodie_json(['success' => false, 'message' => 'Cart items were invalid.'], 422);
}

$tax = (int) round($subtotal * 0.05);
$deliveryCharges = $subtotal > 500 ? 0 : 50;
$grandTotal = $subtotal + $tax + $deliveryCharges;

foodie_pdo()->beginTransaction();

try {
    $orderStatement = foodie_pdo()->prepare('INSERT INTO orders (user_id, subtotal, tax, delivery_charges, total_amount, status, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())');
    $orderStatement->execute([
        $user['id'],
        $subtotal,
        $tax,
        $deliveryCharges,
        $grandTotal,
        'placed',
    ]);

    $orderId = (int) foodie_pdo()->lastInsertId();
    $itemStatement = foodie_pdo()->prepare('INSERT INTO order_items (order_id, item_name, price, quantity, line_total) VALUES (?, ?, ?, ?, ?)');

    foreach ($normalizedItems as $item) {
        $itemStatement->execute([
            $orderId,
            $item['name'],
            $item['price'],
            $item['quantity'],
            $item['line_total'],
        ]);
    }

    foodie_pdo()->commit();
} catch (Throwable $exception) {
    foodie_pdo()->rollBack();
    foodie_json(['success' => false, 'message' => 'Could not save order.'], 500);
}

foodie_json([
    'success' => true,
    'message' => 'Order placed successfully.',
    'order_id' => $orderId,
    'total' => $grandTotal,
]);
