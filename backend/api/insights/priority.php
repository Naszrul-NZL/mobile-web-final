<?php
// GET insights/priority.php?id=1 -> one report with its priority score.
require __DIR__ . '/../../lib/bootstrap.php';
require __DIR__ . '/_priority.php';
require_method('GET');
require_login();

$report = load_report_with_age((int) text($_GET, 'id'));
$priority = calculate_priority($report);
unset($report['description']);   // this page does not show it

respond(['report' => $report, 'priority' => $priority]);
