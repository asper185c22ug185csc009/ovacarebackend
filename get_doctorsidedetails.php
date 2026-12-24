<?php
header("Content-Type: application/json");
require_once "config.php";

$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https" : "http";
$host = $_SERVER['HTTP_HOST'];
$baseUrl = $protocol . "://" . $host . "/ovacare_api/";

$sql = "
    SELECT 
        u.id,
        u.full_name,
        u.profile,
        IFNULL(dp.steps,0) AS steps,
        dp.entry_date
    FROM users u
    LEFT JOIN (
        SELECT d1.*
        FROM daily_progress d1
        INNER JOIN (
            SELECT user_id, MAX(entry_date) AS max_date
            FROM daily_progress
            GROUP BY user_id
        ) d2 ON d1.user_id = d2.user_id AND d1.entry_date = d2.max_date
    ) dp ON dp.user_id = u.id
    WHERE u.role='patient'
    ORDER BY dp.entry_date DESC
";

$q = mysqli_query($conn,$sql);

$patients = [];

while($row = mysqli_fetch_assoc($q)) {

    $imageUrl = null;
    if(!empty($row['profile'])){
        $imageUrl = $baseUrl . ltrim($row['profile'],'/');
    }

    $steps = intval($row['steps']);
    if($steps < 3000) $status="Vital";
    elseif($steps < 6000) $status="Moderate";
    else $status="Stable";

    $patients[] = [
        "id" => intval($row['id']),
        "name" => $row['full_name'],
        "profile_image" => $imageUrl,
        "status" => $status,
        "last_updated" => $row['entry_date'] ? date("j M",strtotime($row['entry_date'])) : "No data"
    ];
}

echo json_encode([
    "status" => true,
    "patients" => $patients
]);
