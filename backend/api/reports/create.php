<?php
// POST reports/create.php -> saves a new report for the logged-in user.
require __DIR__ . '/../../lib/bootstrap.php';
require __DIR__ . '/_shared.php';
require_method('POST');
$userId = require_login();

$report = validate_report(body());

// The status is not read from the request: every new report starts as pending.
$stmt = db()->prepare(
    "INSERT INTO reports (user_id, title, description, category, building, severity, status, latitude, longitude)
     VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?)"
);
$stmt->execute([
    $userId,
    $report['title'],
    $report['description'],
    $report['category'],
    $report['building'],
    $report['severity'],
    $report['latitude'],
    $report['longitude'],
]);

respond(['id' => (int) db()->lastInsertId()], 'Report created.', 201);
