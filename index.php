<?php
session_start();
if (!file_exists(__DIR__ . '/vendor/autoload.php')) {
    die('<h2>Run: composer install</h2><p>Sa IDS folder, open CMD/PowerShell at mag-type: <code>composer install</code></p>');
}
require_once __DIR__ . '/vendor/autoload.php';

$isConnected = false;
$client = null;
$driveService = null;

// Check kung may credentials.json
$credsPath = __DIR__ . '/credentials.json';
$tokenPath = __DIR__ . '/token.json';

if (file_exists($credsPath) && file_exists($tokenPath)) {
    $client = new Google\Client();
    $client->setAuthConfig($credsPath);
    $client->addScope(Google\Service\Drive::DRIVE_FILE);
    $client->setRedirectUri('http://localhost/IDS/oauth_callback.php');
    $client->setAccessType('offline');
    
    $client->setAccessToken(json_decode(file_get_contents($tokenPath), true));
    
    if ($client->isAccessTokenExpired()) {
        if ($client->getRefreshToken()) {
            $client->fetchAccessTokenWithRefreshToken($client->getRefreshToken());
            file_put_contents($tokenPath, json_encode($client->getAccessToken()));
        } else {
            unlink($tokenPath);
        }
    }
    
    if (!$client->isAccessTokenExpired()) {
        $driveService = new Google\Service\Drive($client);
        $isConnected = true;
    }
}

// Handle upload to Drive
$uploadResult = null;
$uploadError = null;

if ($isConnected && isset($_POST['send_drive'])) {
    $content = trim($_POST['content'] ?? '');
    
    if (empty($content)) {
        $uploadError = 'Walang laman ang textbox.';
    } else {
        try {
            $fileName = 'IDS_' . date('Y-m-d_H-i-s') . '.txt';
            $fileMetadata = new Google\Service\Drive\DriveFile([
                'name' => $fileName,
                'mimeType' => 'text/plain'
            ]);
            
            $file = $driveService->files->create($fileMetadata, [
                'data' => $content,
                'mimeType' => 'text/plain',
                'uploadType' => 'multipart'
            ]);
            
            $uploadResult = [
                'name' => $fileName,
                'id' => $file->getId(),
                'url' => 'https://drive.google.com/file/d/' . $file->getId() . '/view'
            ];
        } catch (Exception $e) {
            $uploadError = 'Error: ' . $e->getMessage();
        }
    }
}
?>
<!DOCTYPE html>
<html lang="tl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Upload to Google Drive - IDS</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', Tahoma, sans-serif;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            color: #eee;
        }
        .container {
            background: rgba(255, 255, 255, 0.08);
            border-radius: 12px;
            padding: 40px;
            width: 100%;
            max-width: 450px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        }
        h1 { font-size: 1.5rem; margin-bottom: 24px; text-align: center; }
        label { display: block; margin-bottom: 8px; font-size: 0.9rem; color: #aaa; }
        input[type="text"] {
            width: 100%; padding: 14px 16px; font-size: 1rem;
            border: 2px solid rgba(255, 255, 255, 0.1);
            border-radius: 8px; background: rgba(255, 255, 255, 0.05);
            color: #fff; margin-bottom: 20px;
        }
        input[type="text"]::placeholder { color: #666; }
        input[type="text"]:focus { outline: none; border-color: #4a90d9; }
        button {
            width: 100%; padding: 14px; font-size: 1rem; font-weight: 600;
            border: none; border-radius: 8px;
            background: linear-gradient(135deg, #4a90d9, #357abd);
            color: white; cursor: pointer;
            transition: transform 0.2s, box-shadow 0.2s;
        }
        button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(74, 144, 217, 0.4);
        }
        .btn-connect {
            background: linear-gradient(135deg, #28a745, #218838);
        }
        .note {
            margin-top: 24px; padding: 12px; font-size: 0.85rem;
            color: #888; background: rgba(0, 0, 0, 0.2);
            border-radius: 8px; border-left: 4px solid #4a90d9;
        }
        .success { border-left-color: #28a745; color: #90EE90; }
        .error { border-left-color: #dc3545; color: #ff6b6b; }
        .small { font-size: 0.8rem; margin-top: 16px; }
        a { color: #4a90d9; }
    </style>
</head>
<body>
    <div class="container">
        <h1>IDS - Send to Google Drive</h1>

        <?php if (isset($_GET['success']) && $_GET['success'] == '1'): ?>
            <div class="note success">✓ Na-connect na ang Google Drive mo!</div>
        <?php endif; ?>

        <?php if (isset($_GET['error'])): ?>
            <div class="note error">May problema sa pag-connect. Subukan ulit.</div>
        <?php endif; ?>

        <?php if (!$isConnected): ?>
            <?php if (!file_exists($credsPath)): ?>
                <div class="note error">
                    <strong>Walang credentials.json!</strong><br><br>
                    Sundin ang setup sa README.md - kailangan mo ng Google Cloud credentials.
                    I-rename ang <code>credentials.json.example</code> at punan ang values.
                </div>
            <?php elseif (!file_exists(__DIR__ . '/vendor/autoload.php')): ?>
                <div class="note error">
                    <strong>I-run muna: composer install</strong><br>
                    Sa folder ng IDS, open CMD at mag-type ng: <code>composer install</code>
                </div>
            <?php else: ?>
                <a href="<?php
                    $c = new Google\Client();
                    $c->setAuthConfig($credsPath);
                    $c->addScope(Google\Service\Drive::DRIVE_FILE);
                    $c->setRedirectUri('http://localhost/IDS/oauth_callback.php');
                    $c->setAccessType('offline');
                    $c->setPrompt('consent');
                    echo $c->createAuthUrl();
                ?>" style="text-decoration: none;">
                    <button type="button" class="btn-connect">Connect to Google Drive</button>
                </a>
            <?php endif; ?>

        <?php else: ?>
            <form method="POST" action="">
                <label for="content">Text na ipapadala sa Google Drive:</label>
                <input type="text" id="content" name="content" 
                    placeholder="Type your text here..."
                    value="<?php echo htmlspecialchars($_POST['content'] ?? ''); ?>">
                <button type="submit" name="send_drive">Send to Google Drive</button>
            </form>

            <?php if ($uploadResult): ?>
                <div class="note success" style="margin-top: 20px;">
                    <strong>✓ Na-upload na sa Google Drive!</strong><br><br>
                    File: <?php echo htmlspecialchars($uploadResult['name']); ?><br>
                    <a href="<?php echo htmlspecialchars($uploadResult['url']); ?>" target="_blank">Buksan sa Drive →</a>
                </div>
            <?php endif; ?>

            <?php if ($uploadError): ?>
                <div class="note error" style="margin-top: 20px;"><?php echo htmlspecialchars($uploadError); ?></div>
            <?php endif; ?>
        <?php endif; ?>

        <div class="note small">
            <strong>Setup (one-time):</strong><br>
            1. <code>composer install</code> sa IDS folder<br>
            2. Google Cloud Console → Create OAuth credentials<br>
            3. I-download credentials, i-rename sa <code>credentials.json</code><br>
            4. Redirect URI: <code>http://localhost/IDS/oauth_callback.php</code>
        </div>
    </div>
</body>
</html>
