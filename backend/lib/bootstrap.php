<?php
// Shared by every endpoint. Start each endpoint with:
//   require __DIR__ . '/../../lib/bootstrap.php';
declare(strict_types=1);

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, X-Session-Id');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Cache-Control: no-store');
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function respond($data = null, string $message = 'OK', int $code = 200): void
{
    http_response_code($code);
    echo json_encode(['success' => true, 'message' => $message, 'data' => $data, 'errors' => null]);
    exit;
}

// $errors is keyed by field name, for example ['title' => 'Title is required.']
function fail(string $message, int $code = 400, ?array $errors = null): void
{
    http_response_code($code);
    echo json_encode(['success' => false, 'message' => $message, 'data' => null, 'errors' => $errors]);
    exit;
}

set_exception_handler(function (Throwable $e): void {
    error_log((string) $e);
    fail('Something went wrong on the server.', 500);
});

function config(string $key)
{
    static $config = null;
    if ($config === null) {
        $file = __DIR__ . '/../config.php';
        if (!is_file($file)) {
            fail('backend/config.php is missing. Copy config.example.php first.', 500);
        }
        $config = require $file;
    }
    return $config[$key] ?? null;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $pdo = new PDO(
            'mysql:host=' . config('db_host') . ';dbname=' . config('db_name') . ';charset=utf8mb4',
            config('db_user'),
            config('db_pass'),
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]
        );
        // The app shows these times as they are, so use Malaysia time on any server.
        $pdo->exec("SET time_zone = '+08:00'");
    }
    return $pdo;
}

function require_method(string $method): void
{
    if ($_SERVER['REQUEST_METHOD'] !== $method) {
        fail('Method not allowed.', 405);
    }
}

// Decoded JSON body as an array
function body(): array
{
    $data = json_decode(file_get_contents('php://input') ?: '', true);
    return is_array($data) ? $data : [];
}

// Read a value as trimmed text. Arrays and missing values become ''.
function text(array $source, string $key): string
{
    $value = $source[$key] ?? '';
    return is_scalar($value) ? trim((string) $value) : '';
}

// PHP session. The app sends the session id in the X-Session-Id header because
// Android WebView blocks cross-site cookies.
function start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $dir = __DIR__ . '/../storage/sessions';
    if (!is_dir($dir)) {
        mkdir($dir, 0700, true);
    }
    session_save_path($dir);
    ini_set('session.use_cookies', '0');
    ini_set('session.use_only_cookies', '0');
    ini_set('session.use_trans_sid', '0');
    ini_set('session.use_strict_mode', '1');
    ini_set('session.gc_maxlifetime', '604800');
    session_cache_limiter('');

    $id = $_SERVER['HTTP_X_SESSION_ID'] ?? '';
    if (preg_match('/^[A-Za-z0-9,-]{22,128}$/', $id)) {
        session_id($id);
    }
    session_start();
}

// Returns the logged-in user's id, or stops with 401.
function require_login(): int
{
    // Only touch session storage when the client actually sent a session id.
    if (!empty($_SERVER['HTTP_X_SESSION_ID'])) {
        start_session();
        if (!empty($_SESSION['user_id'])) {
            return (int) $_SESSION['user_id'];
        }
    }
    if (config('dev_user_id')) {
        return (int) config('dev_user_id');
    }
    fail('Please log in to continue.', 401);
}
