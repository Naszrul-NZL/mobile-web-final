<?php
require __DIR__ . '/../../lib/bootstrap.php';
require_method('POST');

require_login();
start_session();
$_SESSION = [];
session_destroy();
respond(null, 'You have logged out.');
