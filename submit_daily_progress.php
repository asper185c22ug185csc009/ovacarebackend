<?php
header('Content-Type: application/json');
require_once 'config.php';

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!$data) {
    $data = $_POST;
}

// Require all fields to be provided
$required = ['user_id','entry_date','steps','calories','sleep_hours','exercise_minutes'];
$missing = [];
$invalid = [];
foreach ($required as $key) {
    if (!isset($data[$key]) || $data[$key] === '') {
        $missing[] = $key;
    }
}
// Basic type checks
if (!in_array('steps', $missing, true) && !is_numeric($data['steps'])) $invalid[] = 'steps';
if (!in_array('calories', $missing, true) && !is_numeric($data['calories'])) $invalid[] = 'calories';
if (!in_array('sleep_hours', $missing, true) && !is_numeric($data['sleep_hours'])) $invalid[] = 'sleep_hours';
if (!in_array('exercise_minutes', $missing, true) && !is_numeric($data['exercise_minutes'])) $invalid[] = 'exercise_minutes';

if ($missing || $invalid) {
    echo json_encode([
        'success' => false,
        'message' => 'Please fill all the fields.',
        'missing' => $missing,
        'invalid' => $invalid
    ]);
    exit;
}

$user_id = isset($data['user_id']) ? intval($data['user_id']) : null;
$entry_date = isset($data['entry_date']) ? $data['entry_date'] : date('Y-m-d');
$steps = isset($data['steps']) ? intval($data['steps']) : 0;
$calories = isset($data['calories']) ? intval($data['calories']) : 0;
$sleep_hours = isset($data['sleep_hours']) ? floatval($data['sleep_hours']) : 0.0;
$exercise_minutes = isset($data['exercise_minutes']) ? intval($data['exercise_minutes']) : 0;

if (!$user_id) {
    echo json_encode(["success" => false, "message" => "Missing 'user_id'."]);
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
    echo json_encode(["success" => false, "message" => "Only patients can submit daily progress."]);
    exit;
}

// Validate date format (YYYY-MM-DD)
$d = DateTime::createFromFormat('Y-m-d', $entry_date);
if (!$d || $d->format('Y-m-d') !== $entry_date) {
    echo json_encode(["success" => false, "message" => "Invalid 'entry_date'. Use 'YYYY-MM-DD'."]);
    exit;
}

// Check if a progress entry already exists for this user and date
$check = mysqli_prepare($conn, "SELECT id FROM daily_progress WHERE user_id = ? AND entry_date = ? LIMIT 1");
if (!$check) {
    echo json_encode(["success" => false, "message" => "DB prepare failed (existence check)", "error" => mysqli_error($conn)]);
    exit;
}
mysqli_stmt_bind_param($check, 'is', $user_id, $entry_date);
mysqli_stmt_execute($check);
mysqli_stmt_bind_result($check, $existing_id);
$hasExisting = mysqli_stmt_fetch($check);
mysqli_stmt_close($check);

if ($hasExisting) {
    // Update existing record
    $stmt = mysqli_prepare($conn, "UPDATE daily_progress SET steps = ?, calories = ?, sleep_hours = ?, exercise_minutes = ? WHERE id = ?");
    if (!$stmt) {
        echo json_encode(["success" => false, "message" => "DB prepare failed (update)", "error" => mysqli_error($conn)]);
        exit;
    }
    // steps(i), calories(i), sleep_hours(d), exercise_minutes(i), id(i)
    mysqli_stmt_bind_param($stmt, 'iidii', $steps, $calories, $sleep_hours, $exercise_minutes, $existing_id);
    $exec = mysqli_stmt_execute($stmt);
    if (!$exec) {
        echo json_encode(["success" => false, "message" => "DB execute failed (update)", "error" => mysqli_stmt_error($stmt)]);
        mysqli_stmt_close($stmt);
        exit;
    }
    mysqli_stmt_close($stmt);
    echo json_encode([
        "success" => true,
        "message" => "Daily progress updated",
        "data" => [
            "id" => $existing_id,
            "user_id" => $user_id,
            "entry_date" => $entry_date,
            "steps" => $steps,
            "calories" => $calories,
            "sleep_hours" => $sleep_hours,
            "exercise_minutes" => $exercise_minutes
        ]
    ]);
} else {
    // Insert new record
    $stmt = mysqli_prepare($conn, "INSERT INTO daily_progress (user_id, entry_date, steps, calories, sleep_hours, exercise_minutes) VALUES (?, ?, ?, ?, ?, ?)");
    if (!$stmt) {
        echo json_encode(["success" => false, "message" => "DB prepare failed (insert)", "error" => mysqli_error($conn)]);
        exit;
    }
    // user_id(i), entry_date(s), steps(i), calories(i), sleep_hours(d), exercise_minutes(i)
    mysqli_stmt_bind_param($stmt, 'isiidi', $user_id, $entry_date, $steps, $calories, $sleep_hours, $exercise_minutes);
    $exec = mysqli_stmt_execute($stmt);
    if (!$exec) {
        echo json_encode(["success" => false, "message" => "DB execute failed (insert)", "error" => mysqli_stmt_error($stmt)]);
        mysqli_stmt_close($stmt);
        exit;
    }
    $insert_id = mysqli_insert_id($conn);
    mysqli_stmt_close($stmt);

    echo json_encode([
        "success" => true,
        "message" => "Daily progress recorded",
        "data" => [
            "id" => $insert_id,
            "user_id" => $user_id,
            "entry_date" => $entry_date,
            "steps" => $steps,
            "calories" => $calories,
            "sleep_hours" => $sleep_hours,
            "exercise_minutes" => $exercise_minutes
        ]
    ]);
}

?>
