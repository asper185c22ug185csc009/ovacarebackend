<?php
header('Content-Type: application/json');
require_once 'config.php';

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!$data) {
    // fallback to form-data
    $data = $_POST;
}

$user_id = isset($data['user_id']) ? intval($data['user_id']) : null;
$answers = isset($data['answers']) ? $data['answers'] : null;

if (!$user_id || !is_array($answers)) {
    echo json_encode(["success" => false, "message" => "Missing or invalid parameters. Provide 'user_id' and 'answers' array."]);
    exit;
}

// Verify user exists and is a Patient
$stmtRole = mysqli_prepare($conn, "SELECT role FROM users WHERE id = ? LIMIT 1");
if (!$stmtRole) {
    echo json_encode(["success" => false, "message" => "DB prepare failed (role check)", "error" => mysqli_error($conn)]);
    exit;
}
mysqli_stmt_bind_param($stmtRole, 'i', $user_id);
mysqli_stmt_execute($stmtRole);
mysqli_stmt_bind_result($stmtRole, $role);
if (!mysqli_stmt_fetch($stmtRole)) {
    mysqli_stmt_close($stmtRole);
    echo json_encode(["success" => false, "message" => "User not found."]);
    exit;
}
mysqli_stmt_close($stmtRole);

if (strtolower(trim($role)) !== 'patient') {
    echo json_encode(["success" => false, "message" => "Only patients can submit the PCOS assessment."]);
    exit;
}

$total = count($answers);
if ($total != 10) {
    echo json_encode(["success" => false, "message" => "Answers array must contain exactly 10 items."]);
    exit;
}

// normalize and count
$yes = 0; $sometimes = 0; $no = 0;
foreach ($answers as $a) {
    $v = strtolower(trim((string)$a));
    if ($v === 'yes') $yes++;
    else if ($v === 'sometimes' || $v === 'sometimes.') $sometimes++;
    else $no++;
}

$percentYes = ($total > 0) ? ($yes / $total) * 100 : 0;

// Category thresholds (adjustable):
// - percentYes <= 50% -> mild
// - 50% < percentYes <= 70% -> moderate
// - percentYes > 70% -> severe
if ($percentYes <= 50) {
    $category = 'mild';
} else if ($percentYes <= 70) {
    $category = 'moderate';
} else {
    $category = 'severe';
}

$answers_json = json_encode(array_values($answers));

$stmt = mysqli_prepare($conn, "INSERT INTO pcos_assessments (user_id, answers, yes_count, sometimes_count, no_count, category, score_percent) VALUES (?, ?, ?, ?, ?, ?, ?)");
if (!$stmt) {
    echo json_encode(["success" => false, "message" => "DB prepare failed", "error" => mysqli_error($conn)]);
    exit;
}

mysqli_stmt_bind_param($stmt, 'isiiisd', $user_id, $answers_json, $yes, $sometimes, $no, $category, $percentYes);
$exec = mysqli_stmt_execute($stmt);
if (!$exec) {
    echo json_encode(["success" => false, "message" => "DB execute failed", "error" => mysqli_stmt_error($stmt)]);
    exit;
}

$insert_id = mysqli_insert_id($conn);
mysqli_stmt_close($stmt);

echo json_encode([
    "success" => true,
    "message" => "Assessment recorded",
    "data" => [
        "id" => $insert_id,
        "user_id" => $user_id,
        "yes_count" => $yes,
        "sometimes_count" => $sometimes,
        "no_count" => $no,
        "score_percent" => round($percentYes,2),
        "category" => $category
    ]
]);

?>
