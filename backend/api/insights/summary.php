<?php
// GET insights/summary.php -> numbers for the dashboard, calculated from the stored reports.
require __DIR__ . '/../../lib/bootstrap.php';
require_method('GET');
require_login();

// In MySQL a comparison is worth 1 when true and 0 when false, so SUM() counts the matches.
// AVG() skips NULL, and the CASE gives NULL for resolved reports, so only open ones are averaged.
$row = db()->query(
    "SELECT COUNT(*) AS total,
            SUM(status = 'pending') AS pending,
            SUM(status = 'in_progress') AS in_progress,
            SUM(status = 'resolved') AS resolved,
            AVG(CASE WHEN status <> 'resolved'
                     THEN TIMESTAMPDIFF(DAY, created_at, NOW()) END) AS open_days
     FROM reports"
)->fetch();

$total = (int) $row['total'];
$resolved = (int) $row['resolved'];

// Calculation: the share of reports that are fixed. Avoid dividing by zero.
$rate = $total > 0 ? (int) round($resolved / $total * 100) : 0;

// Selection: choose the message that matches the rate
if ($total === 0) {
    $health = ['level' => 'medium', 'message' => 'No reports yet.'];
} elseif ($rate >= 75) {
    $health = ['level' => 'success', 'message' => 'Most problems are fixed. Good work.'];
} elseif ($rate >= 50) {
    $health = ['level' => 'warning', 'message' => 'Progress is steady, but some problems are still open.'];
} else {
    $health = ['level' => 'danger', 'message' => 'Many problems are still open. Follow up on the oldest ones.'];
}

$categories = db()->query(
    'SELECT category, COUNT(*) AS total
     FROM reports
     GROUP BY category
     ORDER BY total DESC, category'
)->fetchAll();

respond([
    'total' => $total,
    'pending' => (int) $row['pending'],
    'in_progress' => (int) $row['in_progress'],
    'resolved' => $resolved,
    'resolution_rate' => $rate,
    'average_open_days' => round((float) $row['open_days'], 1),
    'health' => $health,
    'by_category' => array_map(
        fn (array $c): array => ['category' => (string) $c['category'], 'count' => (int) $c['total']],
        $categories
    ),
]);
