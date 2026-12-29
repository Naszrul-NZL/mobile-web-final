<?php
// POST reports/update.php -> changes a report. Only its owner may do this.
require __DIR__ . '/../../lib/bootstrap.php';
require __DIR__ . '/_shared.php';
require_method('POST');
$userId = require_login();

$input = body();
$id = (int) text($input, 'id');
find_own_report($id, $userId);

$status = text($input, 'status');
$report = validate_report($input, $status);

// user_id and photo_path are left out on purpose. They never change here.
$stmt = db()->prepare(
    'UPDATE reports
     SET title = ?, description = ?, category = ?, building = ?, severity = ?, status = ?,
         latitude = ?, longitude = ?
     WHERE id = ?'
);
$stmt->execute([
    $report['title'],
    $report['description'],
    $report['category'],
    $report['building'],
    $report['severity'],
    $status,
    $report['latitude'],
    $report['longitude'],
    $id,
]);

respond(['id' => $id], 'Report updated.');
