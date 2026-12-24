<?php
header("Content-Type: application/json");
require_once "config.php";

// 🔥 Only use $_POST for form-data
$email    = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';

if (empty($email) || empty($password)) {
    echo json_encode([
        "success" => false,
        "message" => "All fields are required"
    ]);
    exit;
}

// Check email exists
$check = mysqli_prepare(
    $conn, "SELECT id FROM users WHERE email = ?");
mysqli_stmt_bind_param($check, "s", $email);
mysqli_stmt_execute($check);
$result = mysqli_stmt_get_result($check);

if (!mysqli_fetch_assoc($result)) {
    echo json_encode([
        "success" => false,
        "message" => "Email not registered"
    ]);
    exit;
}

// Hash password
$hashedPassword = password_hash($password, PASSWORD_BCRYPT);

// Update password
$update = mysqli_prepare($conn, "UPDATE users SET password=? WHERE email=?");
mysqli_stmt_bind_param($update, "ss", $hashedPassword, $email);

if (mysqli_stmt_execute($update)) {
    echo json_encode([
        "success" => true,
        "message" => "Password reset successfully"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Password reset failed"
    ]);
}
?>
