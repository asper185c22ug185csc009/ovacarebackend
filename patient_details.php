<?php
session_start();
header("Content-Type: application/json");
require_once "config.php";


// Collect form-data
$user_id        = isset($_POST['user_id']) ? intval($_POST['user_id']) : 0;
$name           = $_POST['name'] ?? '';
$age            = isset($_POST['age']) ? intval($_POST['age']) : 0;
$height_cm      = isset($_POST['height_cm']) ? floatval($_POST['height_cm']) : 0.0;
$weight_kg      = isset($_POST['weight_kg']) ? floatval($_POST['weight_kg']) : 0.0;
$hip_cm         = isset($_POST['hip_cm']) ? floatval($_POST['hip_cm']) : 0.0;
$waist_cm       = isset($_POST['waist_cm']) ? floatval($_POST['waist_cm']) : 0.0;
$marital_status = $_POST['marital_status'] ?? '';
$children_count = $_POST['children_count'] ?? '';
$other_diseases = $_POST['other_diseases'] ?? '';

if ($user_id <= 0) {
    echo json_encode(["success" => false, "message" => "Invalid or missing user_id"]);
    exit;
}

// Verify the user exists and is a Patient
$u_stmt = mysqli_prepare($conn, "SELECT role FROM users WHERE id = ? LIMIT 1");
if (!$u_stmt) {
    echo json_encode(["success" => false, "message" => "DB prepare failed"]);
    exit;
}
mysqli_stmt_bind_param($u_stmt, "i", $user_id);
mysqli_stmt_execute($u_stmt);
mysqli_stmt_bind_result($u_stmt, $role);
if (!mysqli_stmt_fetch($u_stmt)) {
    mysqli_stmt_close($u_stmt);
    echo json_encode(["success" => false, "message" => "User not found"]);
    exit;
}
mysqli_stmt_close($u_stmt);

if (strtolower($role) !== 'patient') {
    echo json_encode(["success" => false, "message" => "Unauthorized: user is not a patient"]);
    exit;
}
// Session authorization check
if (!isset($_SESSION['user_id']) || intval($_SESSION['user_id']) !== $user_id) {
    echo json_encode(["success" => false, "message" => "Unauthorized access"]);
    exit;
}


// Calculate BMI (server-side safety)
$bmi = null;
if ($height_cm > 0 && $weight_kg > 0) {
    $height_m = $height_cm / 100.0;
    if ($height_m > 0) {
        $bmi = $weight_kg / ($height_m * $height_m);
    }
}

// Check if record exists for this patient
$check_stmt = mysqli_prepare($conn, "SELECT id FROM patient_details WHERE user_id = ? LIMIT 1");
if (!$check_stmt) {
    echo json_encode(["success" => false, "message" => "DB prepare failed"]);
    exit;
}
mysqli_stmt_bind_param($check_stmt, "i", $user_id);
mysqli_stmt_execute($check_stmt);
mysqli_stmt_store_result($check_stmt);
$exists = mysqli_stmt_num_rows($check_stmt) > 0;
mysqli_stmt_close($check_stmt);

if ($exists) {
    // Update existing record
    $stmt = mysqli_prepare(
        $conn,
        "UPDATE patient_details SET name = ?, age = ?, height_cm = ?, weight_kg = ?, bmi = ?, hip_cm = ?, waist_cm = ?, marital_status = ?, children_count = ?, other_diseases = ? WHERE user_id = ?"
    );
    if (!$stmt) {
        echo json_encode(["success" => false, "message" => "DB prepare failed"]);
        exit;
    }
    mysqli_stmt_bind_param(
        $stmt,
        "sidddddsssi",
        $name,
        $age,
        $height_cm,
        $weight_kg,
        $bmi,
        $hip_cm,
        $waist_cm,
        $marital_status,
        $children_count,
        $other_diseases,
        $user_id
    );
    $ok = mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);
    if ($ok) {
        echo json_encode(["success" => true, "message" => "Patient details updated successfully"]);
    } else {
        echo json_encode(["success" => false, "message" => "Failed to update patient details"]);
    }
} else {
    // Insert new record
    $stmt = mysqli_prepare(
        $conn,
        "INSERT INTO patient_details (user_id, name, age, height_cm, weight_kg, bmi, hip_cm, waist_cm, marital_status, children_count, other_diseases) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );
    if (!$stmt) {
        echo json_encode(["success" => false, "message" => "DB prepare failed"]);
        exit;
    }
    mysqli_stmt_bind_param(
        $stmt,
        "isidddddsss",
        $user_id,
        $name,
        $age,
        $height_cm,
        $weight_kg,
        $bmi,
        $hip_cm,
        $waist_cm,
        $marital_status,
        $children_count,
        $other_diseases
    );
    $ok = mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);
    if ($ok) {
        echo json_encode(["success" => true, "message" => "Patient details saved successfully"]);
    } else {
        echo json_encode(["success" => false, "message" => "Failed to save patient details"]);
    }
}
?>
