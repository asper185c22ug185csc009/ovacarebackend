<?php
header("Content-Type: application/json");
require "config.php";

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["success" => false, "message" => "Invalid request"]);
    exit;
}

// Required fields
$user_id     = $_POST['user_id'] ?? '';
$title       = $_POST['title'] ?? '';
$description = $_POST['description'] ?? '';

if (empty($user_id) || empty($title)) {
    echo json_encode(["success" => false, "message" => "Missing required fields"]);
    exit;
}

// Check file
if (!isset($_FILES['video'])) {
    echo json_encode(["success" => false, "message" => "Video file required"]);
    exit;
}

$video      = $_FILES['video'];
$videoName  = time() . "_" . basename($video['name']);
$videoType  = $video['type'];
$videoSize  = $video['size'];
$uploadDir  = "uploads/videos/";
$videoPath  = $uploadDir . $videoName;

// Allowed video types
$allowedTypes = ['video/mp4', 'video/mov', 'video/avi', 'video/mkv'];

if (!in_array($videoType, $allowedTypes)) {
    echo json_encode(["success" => false, "message" => "Invalid video format"]);
    exit;
}

// Move file
if (move_uploaded_file($video['tmp_name'], $videoPath)) {

    $query = "INSERT INTO videos 
        (user_id, title, description, video_name, video_path, video_size, video_type)
        VALUES (?, ?, ?, ?, ?, ?, ?)";

    $stmt = mysqli_prepare($conn, $query);
    mysqli_stmt_bind_param(
        $stmt,
        "issssis",
        $user_id,
        $title,
        $description,
        $videoName,
        $videoPath,
        $videoSize,
        $videoType
    );

    if (mysqli_stmt_execute($stmt)) {
        echo json_encode([
            "success" => true,
            "message" => "Video uploaded successfully"
        ]);
    } else {
        echo json_encode([
            "success" => false,
            "message" => "Database insert failed"
        ]);
    }

} else {
    echo json_encode([
        "success" => false,
        "message" => "Video upload failed"
    ]);
}
?>
