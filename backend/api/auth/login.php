<?php
require __DIR__ . '/../../lib/bootstrap.php';
require_method('POST');

$input = body();
$stmt = db()->prepare('SELECT id, full_name, email, password_hash FROM users WHERE email = ?');
$stmt->execute([strtolower(text($input, 'email'))]);
$user = $stmt->fetch();

// Do not trim passwords
$password = is_string($input['password'] ?? null) ? $input['password'] : '';
if (!$user || !password_verify($password, $user['password_hash'])) {
    fail('Wrong email or password.', 422);   // same message for both, and never 401 here
}

start_session();
session_regenerate_id(true);
$_SESSION['user_id'] = (int) $user['id'];
unset($user['password_hash']);
respond(['session_id' => session_id(), 'user' => $user], 'Welcome back.');
