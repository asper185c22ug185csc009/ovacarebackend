<?php
ob_clean();
ob_start();
error_reporting(0);
ini_set('display_errors', 0);
header("Content-Type: application/json; charset=UTF-8");
require_once "config.php";

$user_id = intval($_POST['user_id'] ?? $_GET['user_id'] ?? 0);
if(!$user_id){
    echo json_encode(["status"=>false,"message"=>"User ID required"]);
    exit;
}

/* -------- STAT SUMMARY -------- */
$statQ = mysqli_prepare($conn,"
    SELECT steps, calories, sleep_hours
    FROM daily_progress
    WHERE user_id = ?
    ORDER BY entry_date DESC
    LIMIT 1
");
mysqli_stmt_bind_param($statQ,"i",$user_id);
mysqli_stmt_execute($statQ);
mysqli_stmt_bind_result($statQ,$steps,$calories,$sleep);
mysqli_stmt_fetch($statQ);
mysqli_stmt_close($statQ);

/* -------- WEIGHT HISTORY -------- */
$weightQ = mysqli_prepare($conn,"
    SELECT DATE_FORMAT(created_at,'%b') AS month, weight_kg
    FROM patient_details
    WHERE user_id = ?
    ORDER BY created_at ASC
");
mysqli_stmt_bind_param($weightQ,"i",$user_id);
mysqli_stmt_execute($weightQ);
mysqli_stmt_bind_result($weightQ,$month,$weight);

$weightData = [];
while(mysqli_stmt_fetch($weightQ)){
    if($weight !== null){
        $weightData[] = ["month"=>$month,"value"=>(double)$weight];
    }
}
mysqli_stmt_close($weightQ);

/* -------- OUTPUT JSON ONLY -------- */
echo json_encode([
    "status"=>true,
    "stats"=>[
        "steps"=>$steps ?? 0,
        "calories"=>$calories ?? 0,
        "sleep_hours"=>$sleep ?? 0
    ],
    "weight_progress"=>$weightData
]);

ob_end_flush();
