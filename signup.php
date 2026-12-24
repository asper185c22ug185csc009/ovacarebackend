<?php
header("Content-Type: application/json");
require_once "config.php";

$allowedRoles = ['Doctor', 'Patient'];

$role            = $_POST['role'] ?? '';
$fullName        = $_POST['full_name'] ?? '';
$email           = $_POST['email'] ?? '';
$phone           = $_POST['phone'] ?? '';
$password        = $_POST['password'] ?? '';
$confirmPassword = $_POST['confirm_password'] ?? '';

if (
    empty($role) || empty($fullName) || empty($email) ||
    empty($phone) || empty($password) || empty($confirmPassword)
) {
    echo json_encode(["success" => false, "message" => "All fields are required"]);
    exit;
}

if (!in_array($role, $allowedRoles)) {
    echo json_encode(["success" => false, "message" => "Invalid role"]);
    exit;
}

if ($password !== $confirmPassword) {
    echo json_encode(["success" => false, "message" => "Passwords do not match"]);
    exit;
}

// Check email exists
$check = mysqli_prepare($conn, "SELECT id FROM users WHERE email = ?");
mysqli_stmt_bind_param($check, "s", $email);
mysqli_stmt_execute($check);
mysqli_stmt_store_result($check);

if (mysqli_stmt_num_rows($check) > 0) {
    echo json_encode(["success" => false, "message" => "Email already registered"]);
    exit;
}

$hashedPassword = password_hash($password, PASSWORD_BCRYPT);

$stmt = mysqli_prepare(
    $conn,
    "INSERT INTO users (role, full_name, email, phone, password)
     VALUES (?, ?, ?, ?, ?)"
);

mysqli_stmt_bind_param($stmt, "sssss",
    $role, $fullName, $email, $phone, $hashedPassword
);

if (mysqli_stmt_execute($stmt)) {
    echo json_encode(["success" => true, "message" => "Account created successfully"]);
} else {
    echo json_encode(["success" => false, "message" => "Signup failed"]);
}
?>
