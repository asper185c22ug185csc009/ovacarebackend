<?php
$host = "localhost";
$user = "root";        // change if needed
$pass = "";            // change if needed
$db   = "ovacare";

$conn = mysqli_connect($host, $user, $pass, $db);

if (!$conn) {
    echo json_encode([
        "success" => false,
        "message" => "Database connection failed"
    ]);
    exit;
}
?>
