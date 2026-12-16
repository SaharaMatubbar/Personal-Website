<?php
declare(strict_types=1);

// Generated from src/music/catalogue.json by scripts/generate-php-catalogue.mjs.
$catalogue = require __DIR__ . '/catalogue.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    http_response_code(405);
    exit('Method not allowed.');
}

$raw = file_get_contents('php://input', false, null, 0, 8193);
if ($raw === false || strlen($raw) > 8192) {
    http_response_code(413);
    exit('Request is too large.');
}

$request = json_decode($raw, true);
$trackId = is_array($request) ? ($request['trackId'] ?? null) : null;
$url = is_array($request) ? ($request['url'] ?? null) : null;
if (!is_string($trackId) || !is_string($url) || ($catalogue[$trackId] ?? null) !== $url) {
    http_response_code(400);
    exit('Unknown track or source URL.');
}

$ytDlp = '/users/webhome/matubbar/.audio-tools/yt-dlp';
$ffmpeg = '/users/webhome/matubbar/.audio-tools/ffmpeg';
if (!is_executable($ytDlp) || !is_executable($ffmpeg)) {
    http_response_code(503);
    exit('The audio tools are unavailable.');
}

set_time_limit(0);
ignore_user_abort(true);
while (ob_get_level() > 0) {
    ob_end_clean();
}

header('Content-Type: audio/mpeg');
header('Cache-Control: no-store, max-age=0');
header('X-Content-Type-Options: nosniff');
header('Content-Disposition: inline; filename="track.mp3"');

$command = escapeshellarg($ytDlp)
    . ' --no-playlist --no-progress --no-cache-dir --format bestaudio --output - '
    . escapeshellarg($url)
    . ' 2>/dev/null | '
    . escapeshellarg($ffmpeg)
    . ' -hide_banner -loglevel error -i pipe:0 -vn -codec:a libmp3lame -q:a 2 -f mp3 pipe:1 2>/dev/null';

$process = proc_open($command, [
    0 => ['file', '/dev/null', 'r'],
    1 => ['pipe', 'w'],
    2 => ['file', '/dev/null', 'a'],
], $pipes);

if (!is_resource($process)) {
    exit;
}

while (!feof($pipes[1])) {
    $chunk = fread($pipes[1], 65536);
    if ($chunk === false) break;
    echo $chunk;
    flush();
    if (connection_aborted()) break;
}

fclose($pipes[1]);
proc_terminate($process);
proc_close($process);
