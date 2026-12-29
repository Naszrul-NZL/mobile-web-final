<?php
require __DIR__ . '/../../lib/bootstrap.php';
require_method('POST');

$input = body();
$fullName = text($input, 'full_name');
$email = strtolower(text($input, 'email'));
// Do not trim passwords
$password = is_string($input['password'] ?? null) ? $input['password'] : '';
$question = text($input, 'security_question');
$answer = strtolower(text($input, 'security_answer'));

$errors = [];
if (strlen($fullName) < 2 || strlen($fullName) > 100) {
    $errors['full_name'] = 'Name must be between 2 and 100 characters.';
}
if (strlen($email) > 150 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Please enter a valid email address.';
}
if (strlen($password) < 8 || strlen($password) > 72) {
    $errors['password'] = 'Password must be between 8 and 72 characters.';
}
if (strlen($question) < 5 || strlen($question) > 150) {
    $errors['security_question'] = 'Security question must be between 5 and 150 characters.';
}
if (strlen($answer) < 2) {
    $errors['security_answer'] = 'Security answer must be at least 2 characters.';
}
if ($errors) {
    fail('Please check the form.', 422, $errors);
}

$check = db()->prepare('SELECT id FROM users WHERE email = ?');
$check->execute([$email]);
if ($check->fetch()) {
    fail('Please check the form.', 422, ['email' => 'This email is already registered.']);
}

$stmt = db()->prepare(
    'INSERT INTO users (full_name, email, password_hash, security_question, security_answer_hash)
     VALUES (?, ?, ?, ?, ?)'
);
$stmt->execute([
    $fullName,
    $email,
    password_hash($password, PASSWORD_DEFAULT),
    $question,
    password_hash($answer, PASSWORD_DEFAULT),
]);

respond(['id' => (int) db()->lastInsertId()], 'Account created.', 201);
