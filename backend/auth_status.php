<?php

declare(strict_types=1);

require __DIR__ . '/config.php';

$user = foodie_current_user();

foodie_json([
    'authenticated' => $user !== null,
    'user' => $user,
]);
