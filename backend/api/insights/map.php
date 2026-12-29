<?php
// GET insights/map.php -> every report that has a location, for the map screen.
require __DIR__ . '/../../lib/bootstrap.php';
require_method('GET');
require_login();

// No user input goes into this query, so there is nothing to bind with "?".
$reports = db()->query(
    'SELECT id, title, category, severity, status, building, latitude, longitude
     FROM reports
     WHERE latitude IS NOT NULL AND longitude IS NOT NULL
     ORDER BY created_at DESC, id DESC'
)->fetchAll();

// MySQL returns DECIMAL as text. Leaflet needs real numbers.
foreach ($reports as &$report) {
    $report['id'] = (int) $report['id'];
    $report['latitude'] = (float) $report['latitude'];
    $report['longitude'] = (float) $report['longitude'];
}
unset($report);

respond(['reports' => $reports]);
