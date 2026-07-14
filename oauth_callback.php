<?php
/**
 * OAuth Callback - Tinatanggap ang authorization code mula sa Google
 * at nagse-save ng access token
 */
require_once __DIR__ . '/vendor/autoload.php';

$client = new Google\Client();
$client->setAuthConfig(__DIR__ . '/credentials.json');
$client->addScope(Google\Service\Drive::DRIVE_FILE);
$client->setRedirectUri('http://localhost/IDS/oauth_callback.php');
$client->setAccessType('offline');
$client->setPrompt('consent');

if (!isset($_GET['code'])) {
    header('Location: index.php');
    exit;
}

$client->fetchAccessTokenWithAuthCode($_GET['code']);
$token = $client->getAccessToken();

if (isset($token['error'])) {
    $_SESSION['drive_error'] = $token['error_description'] ?? 'Auth failed';
    header('Location: index.php?error=1');
    exit;
}

file_put_contents(__DIR__ . '/token.json', json_encode($token));
header('Location: index.php?success=1');
exit;
