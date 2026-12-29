<?php
// GET reports/get.php?id=5 -> one report.
require __DIR__ . '/../../lib/bootstrap.php';
require __DIR__ . '/_shared.php';
require_method('GET');
$userId = require_login();

$stmt = db()->prepare(
    'SELECT r.*, u.full_name AS reporter_name
     FROM reports r JOIN users u ON u.id = r.user_id WHERE r.id = ?'
);
$stmt->execute([(int) text($_GET, 'id')]);
$report = $stmt->fetch();
if (!$report) {
    fail('Report not found.', 404);
}

respond(['report' => format_report($report, $userId)]);
