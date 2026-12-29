<?php
require __DIR__ . '/../../lib/bootstrap.php';
require_method('GET');

$userId = require_login();
$stmt = db()->prepare('SELECT id, full_name, email FROM users WHERE id = ?');
$stmt->execute([$userId]);
$user = $stmt->fetch();
if (!$user) {
    fail('User not found.', 404);
}

respond(['user' => $user]);
