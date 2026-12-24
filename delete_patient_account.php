<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST");
header("Access-Control-Allow-Headers: Content-Type");

require_once "config.php";

// Get user_id from request
$user_id = $_POST['user_id'] ?? $_GET['user_id'] ?? '';

if (empty($user_id) || !is_numeric($user_id)) {
    echo json_encode([
        "success" => false,
        "message" => "user_id is required and must be numeric"
    ]);
    exit;
}

try {
    // Verify user exists, is a Patient, and get profile image path
    $userQuery = "SELECT id, role, profile FROM users WHERE id = ?";
    $stmt = mysqli_prepare($conn, $userQuery);
    if (!$stmt) throw new Exception("Prepare failed: " . mysqli_error($conn));

    mysqli_stmt_bind_param($stmt, "i", $user_id);
    mysqli_stmt_execute($stmt);
    $userResult = mysqli_stmt_get_result($stmt);

    if (!$user = mysqli_fetch_assoc($userResult)) {
        echo json_encode([
            "success" => false,
            "message" => "User not found"
        ]);
        exit;
    }

    mysqli_stmt_close($stmt);

    // Check if user is Patient
    if ($user['role'] !== 'Patient') {
        echo json_encode([
            "success" => false,
            "message" => "Only patients can delete their account"
        ]);
        exit;
    }

    // Delete associated profile image if exists
    if (!empty($user['profile']) && file_exists($user['profile'])) {
        unlink($user['profile']);
    }

    // Delete patient details records
    $deletePatientQuery = "DELETE FROM patient_details WHERE user_id = ?";
    $stmt = mysqli_prepare($conn, $deletePatientQuery);
    if (!$stmt) throw new Exception("Prepare failed: " . mysqli_error($conn));

    mysqli_stmt_bind_param($stmt, "i", $user_id);
    mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);

    // Delete user account
    $deleteUserQuery = "DELETE FROM users WHERE id = ? AND role = ?";
    $stmt = mysqli_prepare($conn, $deleteUserQuery);
    if (!$stmt) throw new Exception("Prepare failed: " . mysqli_error($conn));

    $role = 'Patient';
    mysqli_stmt_bind_param($stmt, "is", $user_id, $role);
    mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);

    echo json_encode([
        "success" => true,
        "message" => "Patient account deleted successfully",
        "data" => [
            "user_id" => (int)$user_id,
            "deleted_at" => date("Y-m-d H:i:s")
        ]
    ]);

} catch (Exception $e) {
    echo json_encode([
        "success" => false,
        "message" => "Error: " . $e->getMessage()
    ]);
} finally {
    mysqli_close($conn);
}

?>
