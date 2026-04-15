<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST");
header("Access-Control-Allow-Headers: Content-Type");

// Path to compiled C++ binary (Windows uses .exe)
$binaryBase = __DIR__ . '/../cpp/main';
$binary = file_exists($binaryBase . '.exe') ? $binaryBase . '.exe' : $binaryBase;

$action = $_GET['action'] ?? '';

if (empty($action)) {
    echo json_encode(["error" => "No action specified"]);
    exit;
}

// Validate binary exists
if (!file_exists($binary)) {
    echo json_encode([
        "error" => "C++ binary not found. Please compile first.",
        "expected_path" => $binary
    ]);
    exit;
}

// ─────────────────────────────────────────
//  Action dispatcher
// ─────────────────────────────────────────
switch ($action) {

    case 'tree':
        $output = shell_exec(escapeshellarg($binary) . " tree 2>&1");
        echo $output;   // Already JSON from C++
        break;

    case 'graph':
        $output = shell_exec(escapeshellarg($binary) . " graph 2>&1");
        echo $output;
        break;

    case 'deadlock':
        $mode   = $_GET['mode'] ?? 'demo';   // 'demo' or 'deadlock'
        // Only allow safe values
        $mode   = in_array($mode, ['demo', 'deadlock']) ? $mode : 'demo';
        $output = shell_exec(escapeshellarg($binary) . " deadlock " . escapeshellarg($mode) . " 2>&1");
        echo $output;
        break;

    case 'dijkstra':
        $src    = intval($_GET['src'] ?? 1);
        $output = shell_exec(escapeshellarg($binary) . " dijkstra " . $src . " 2>&1");
        echo $output;
        break;

    case 'kruskal':
        $output = shell_exec(escapeshellarg($binary) . " kruskal 2>&1");
        echo $output;
        break;

    case 'topo':
        $output = shell_exec(escapeshellarg($binary) . " topo 2>&1");
        echo $output;
        break;

    default:
        echo json_encode(["error" => "Unknown action: $action"]);
        break;
}
?>
