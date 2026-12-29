<?php
require __DIR__ . '/../../lib/bootstrap.php';
require_method('POST');

$input = body();
$email = strtolower(text($input, 'email'));
$answer = strtolower(text($input, 'answer'));
// Do not trim passwords
$newPassword = is_string($input['new_password'] ?? null) ? $input['new_password'] : '';

if (strlen($newPassword) < 8 || strlen($newPassword) > 72) {
    fail('Please check the form.', 422, ['new_password' => 'Password must be between 8 and 72 characters.']);
}

$stmt = db()->prepare(
    'SELECT id, security_answer_hash, reset_attempts, (reset_locked_until > NOW()) AS is_locked
     FROM users WHERE email = ?'
);
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user) {
    fail('The answer is not correct.', 422);
}

if ($user['is_locked']) {
    fail('Too many attempts. Try again in 15 minutes.', 422);
}

if (!password_verify($answer, $user['security_answer_hash'])) {
    // Set reset_locked_until before reset_attempts because MySQL assigns left to right
    $update = db()->prepare(
        'UPDATE users
         SET reset_locked_until = IF(reset_attempts + 1 >= 5, NOW() + INTERVAL 15 MINUTE, NULL),
             reset_attempts = IF(reset_attempts + 1 >= 5, 0, reset_attempts + 1)
         WHERE id = ?'
    );
    $update->execute([(int) $user['id']]);
    fail('The answer is not correct.', 422);
}

$update = db()->prepare(
    'UPDATE users
     SET password_hash = ?, reset_attempts = 0, reset_locked_until = NULL
     WHERE id = ?'
);
$update->execute([password_hash($newPassword, PASSWORD_DEFAULT), (int) $user['id']]);

respond(null, 'Password has been reset.');
