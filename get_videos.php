<?php
header("Content-Type: application/json");
require "config.php";

$sql = "SELECT 
            id,
            user_id,
            title,
            description,
            video_name,
            video_path,
            video_size,
            video_type,
            created_at,
            status
        FROM videos
        ORDER BY id DESC";

$result = mysqli_query($conn, $sql);

$videos = [];

if ($result) {
    while ($row = mysqli_fetch_assoc($result)) {
        $row['video_url'] = "http://localhost/ovacare_api/" . $row['video_path'];
        $videos[] = $row;
    }

    echo json_encode([
        "success" => true,
        "count" => count($videos),
        "data" => $videos
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Failed to fetch videos"
    ]);
}
?>
