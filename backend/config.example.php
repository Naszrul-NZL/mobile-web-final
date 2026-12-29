<?php
// Copy this file to config.php and fill in your own values.
// config.php is git-ignored. Never commit it.
return [
    'db_host' => '127.0.0.1',
    'db_name' => 'campusfix',
    'db_user' => 'root',
    'db_pass' => '',

    // AI feature (server-side only)
    'ai_key'   => '',
    'ai_model' => '',

    // LOCAL DEVELOPMENT ONLY: act as this user id when no session is sent,
    // so nobody has to wait for the login screens. Keep it null on the live server.
    'dev_user_id' => null,
];
