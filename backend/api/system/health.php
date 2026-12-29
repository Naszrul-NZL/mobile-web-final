<?php
require __DIR__ . '/../../lib/bootstrap.php';
require_method('GET');
db()->query('SELECT 1');
respond(['database' => 'connected'], 'Backend is running.');
