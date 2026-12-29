<?php
// POST reports/delete.php -> deletes a report and its photo. Only its owner may do this.
require __DIR__ . '/../../lib/bootstrap.php';
require __DIR__ . '/_shared.php';
require_method('POST');
$userId = require_login();

$id = (int) text(body(), 'id');
$report = find_own_report($id, $userId);

$stmt = db()->prepare('DELETE FROM reports WHERE id = ?');
$stmt->execute([$id]);
delete_photo_file($report['photo_path']);

respond(null, 'Report deleted.');
