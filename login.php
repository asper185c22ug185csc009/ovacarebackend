<?php
session_start();  
header("Content-Type: application/json");
require_once "config.php";

// Get form-data
$email    = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';
$role     = $_POST['role'] ?? '';

// Validation
if (empty($email) || empty($password) || empty($role)) {
    echo json_encode([
        "success" => false,
        "message" => "Email, password and role are required"
    ]);
    exit;
}

// Fetch user by email + role
$stmt = mysqli_prepare(
    $conn,
    "SELECT id, role, full_name, email, phone, password 
     FROM users 
     WHERE email = ? AND role = ?"
);

mysqli_stmt_bind_param($stmt, "ss", $email, $role);
mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);

if ($user = mysqli_fetch_assoc($result)) {

    // Verify password
    if (password_verify($password, $user['password'])) {
        $_SESSION['user_id'] = $user['id'];
        echo json_encode([
            "success" => true,
            "message" => "Login successful",
            "user" => [
                "id"        => $user['id'],
                "role"      => $user['role'],
                "full_name" => $user['full_name'],
                "email"     => $user['email'],
                "phone"     => $user['phone']
            ]
        ]);

    } else {
        echo json_encode([
            "success" => false,
            "message" => "Invalid password"
        ]);
    }

} else {
    echo json_encode([
        "success" => false,
        "message" => "User not found for selected role"
    ]);
}
?>
