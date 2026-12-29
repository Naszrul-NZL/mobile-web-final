<?php
require __DIR__ . '/../../lib/bootstrap.php';
require_method('POST');

$email = strtolower(text(body(), 'email'));
$stmt = db()->prepare('SELECT security_question FROM users WHERE email = ?');
$stmt->execute([$email]);
$row = $stmt->fetch();

$question = $row ? $row['security_question'] : 'What is your favourite colour?';
respond(['question' => $question]);
