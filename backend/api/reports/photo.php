<?php
// POST form-data reports/photo.php (id, photo) -> saves or replaces the photo of a report.
require __DIR__ . '/../../lib/bootstrap.php';
require __DIR__ . '/_shared.php';
require_method('POST');
$userId = require_login();

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

$id = (int) text($_POST, 'id');
$report = find_own_report($id, $userId);

$photo = $_FILES['photo'] ?? null;
if (!$photo || $photo['error'] === UPLOAD_ERR_NO_FILE) {
    fail('Please choose a photo.', 422, ['photo' => 'No photo was sent.']);
}
if ($photo['error'] === UPLOAD_ERR_INI_SIZE || $photo['size'] > MAX_PHOTO_BYTES) {
    fail('The photo must be 5 MB or smaller.', 422, ['photo' => 'The photo is too large.']);
}
if ($photo['error'] !== UPLOAD_ERR_OK) {
    fail('The photo did not arrive. Please try again.', 422, ['photo' => 'The upload was not complete.']);
}

// Look inside the file for its real type. The name and the browser's type can be faked.
$types = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
$mime = (new finfo(FILEINFO_MIME_TYPE))->file($photo['tmp_name']);
if (!isset($types[$mime])) {
    fail('Please choose a JPG, PNG or WebP photo.', 422, ['photo' => 'Unsupported file type.']);
}

// A random name cannot be guessed and never overwrites another photo.
$name = bin2hex(random_bytes(16)) . '.' . $types[$mime];
if (!move_uploaded_file($photo['tmp_name'], __DIR__ . '/../../uploads/' . $name)) {
    fail('Could not save the photo. Please try again.', 500);
}

$photoPath = 'uploads/' . $name;
$stmt = db()->prepare('UPDATE reports SET photo_path = ? WHERE id = ?');
$stmt->execute([$photoPath, $id]);
delete_photo_file($report['photo_path']);   // the old photo goes only after the new one is saved

respond(['photo_path' => $photoPath], 'Photo saved.');
