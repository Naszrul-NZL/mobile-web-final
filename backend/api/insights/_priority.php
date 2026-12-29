<?php
// Shared by priority.php and advice.php. Not an endpoint on its own.

// Loads one report and how many days ago it was created, or stops with 404.
function load_report_with_age(int $id): array
{
    $stmt = db()->prepare(
        'SELECT id, title, description, category, building, severity, status, latitude, longitude,
                TIMESTAMPDIFF(DAY, created_at, NOW()) AS days_open
         FROM reports WHERE id = ?'
    );
    $stmt->execute([$id]);
    $report = $stmt->fetch();
    if (!$report) {
        fail('Report not found.', 404);
    }

    $report['id'] = (int) $report['id'];
    $report['days_open'] = (int) $report['days_open'];
    foreach (['latitude', 'longitude'] as $field) {
        $report[$field] = $report[$field] === null ? null : (float) $report[$field];
    }
    return $report;
}

// Severity (10 to 40) + 3 per day open (up to 45) + 15 for electrical. The maximum is 100.
// Example: high (40) + 9 days (27) + electrical (15) = 82, "Act today".
function calculate_priority(array $report): array
{
    if ($report['status'] === 'resolved') {
        return ['score' => 0, 'label' => 'Done', 'color' => 'success'];
    }

    switch ($report['severity']) {
        case 'high':
            $score = 40;
            break;
        case 'medium':
            $score = 25;
            break;
        default:
            $score = 10;
    }

    $score += min(45, 3 * max(0, (int) $report['days_open']));

    if ($report['category'] === 'electrical') {
        $score += 15;   // safety risk
    }

    if ($score >= 70) {
        return ['score' => $score, 'label' => 'Act today', 'color' => 'danger'];
    }
    if ($score >= 40) {
        return ['score' => $score, 'label' => 'Plan this week', 'color' => 'warning'];
    }
    return ['score' => $score, 'label' => 'Monitor', 'color' => 'primary'];
}
