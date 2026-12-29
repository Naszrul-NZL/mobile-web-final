<?php
// GET reports/list.php?q=&status=&category=&severity=&mine=1 -> matching reports, newest first.
require __DIR__ . '/../../lib/bootstrap.php';
require __DIR__ . '/_shared.php';
require_method('GET');
$userId = require_login();

$sql = 'SELECT r.*, u.full_name AS reporter_name
        FROM reports r JOIN users u ON u.id = r.user_id WHERE 1 = 1';
$params = [];

$q = text($_GET, 'q');
if ($q !== '') {
    // Escape % and _ so they are searched as normal characters, not as wildcards.
    $like = '%' . addcslashes($q, '%_\\') . '%';
    $sql .= ' AND (r.title LIKE ? OR r.building LIKE ? OR r.description LIKE ?)';
    array_push($params, $like, $like, $like);
}
foreach (['status', 'category', 'severity'] as $field) {
    $value = text($_GET, $field);
    if ($value !== '') {
        $sql .= " AND r.$field = ?";      // $field comes from our own list, never from the user
        $params[] = $value;
    }
}
if (text($_GET, 'mine') === '1') {
    $sql .= ' AND r.user_id = ?';
    $params[] = $userId;
}
$sql .= ' ORDER BY r.created_at DESC, r.id DESC';

$stmt = db()->prepare($sql);
$stmt->execute($params);
$reports = array_map(fn (array $row): array => format_report($row, $userId), $stmt->fetchAll());

respond(['reports' => $reports]);
