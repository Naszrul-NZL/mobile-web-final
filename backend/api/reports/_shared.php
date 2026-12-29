<?php
// Functions shared by the report endpoints. This file is included, never called directly.

const REPORT_CATEGORIES = ['electrical', 'plumbing', 'furniture', 'network', 'cleanliness', 'other'];
const REPORT_SEVERITIES = ['low', 'medium', 'high'];
const REPORT_STATUSES = ['pending', 'in_progress', 'resolved'];

// Checks the submitted fields and returns the clean values.
// Stops with 422 and one message per wrong field, so nothing is saved.
// $status is only given when updating, because new reports are always pending.
function validate_report(array $input, ?string $status = null): array
{
    $report = [
        'title' => text($input, 'title'),
        'description' => text($input, 'description'),
        'category' => text($input, 'category'),
        'building' => text($input, 'building'),
        'severity' => text($input, 'severity'),
        'latitude' => null,
        'longitude' => null,
    ];
    $errors = [];

    // field => [label, shortest, longest]
    $lengths = [
        'title' => ['Title', 5, 120],
        'description' => ['Description', 10, 1000],
        'building' => ['Building', 2, 120],
    ];
    foreach ($lengths as $field => [$label, $min, $max]) {
        $length = mb_strlen($report[$field], 'UTF-8');
        if ($length < $min || $length > $max) {
            $errors[$field] = "$label must be between $min and $max characters.";
        }
    }

    if (!in_array($report['category'], REPORT_CATEGORIES, true)) {
        $errors['category'] = 'Please choose a category.';
    }
    if (!in_array($report['severity'], REPORT_SEVERITIES, true)) {
        $errors['severity'] = 'Please choose a severity.';
    }
    if ($status !== null && !in_array($status, REPORT_STATUSES, true)) {
        $errors['status'] = 'Please choose a status.';
    }

    // The location is optional, but half a location is an error.
    $latitude = text($input, 'latitude');
    $longitude = text($input, 'longitude');
    if ($latitude !== '' || $longitude !== '') {
        if (!is_numeric($latitude) || abs((float) $latitude) > 90) {
            $errors['latitude'] = 'Latitude must be a number from -90 to 90.';
        }
        if (!is_numeric($longitude) || abs((float) $longitude) > 180) {
            $errors['longitude'] = 'Longitude must be a number from -180 to 180.';
        }
        $report['latitude'] = (float) $latitude;
        $report['longitude'] = (float) $longitude;
    }

    if ($errors) {
        fail('Please check the form.', 422, $errors);
    }
    return $report;
}

// Loads a report that this user may change. Stops with 404 (missing) or 403 (not the owner).
function find_own_report(int $id, int $userId): array
{
    $stmt = db()->prepare('SELECT * FROM reports WHERE id = ?');
    $stmt->execute([$id]);
    $report = $stmt->fetch();
    if (!$report) {
        fail('Report not found.', 404);
    }
    if ((int) $report['user_id'] !== $userId) {
        fail('You can only change your own reports.', 403);
    }
    return $report;
}

// MySQL returns DECIMAL as text. Turn a row into the Report object in the API contract.
function format_report(array $row, int $userId): array
{
    $row['id'] = (int) $row['id'];
    $row['user_id'] = (int) $row['user_id'];
    $row['latitude'] = $row['latitude'] === null ? null : (float) $row['latitude'];
    $row['longitude'] = $row['longitude'] === null ? null : (float) $row['longitude'];
    $row['is_owner'] = $row['user_id'] === $userId;
    return $row;
}

// Removes a photo file from uploads/. basename() keeps the path inside that folder.
function delete_photo_file(?string $photoPath): void
{
    if ($photoPath) {
        @unlink(__DIR__ . '/../../uploads/' . basename($photoPath));
    }
}
