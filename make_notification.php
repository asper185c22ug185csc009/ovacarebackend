<?php
header("Content-Type: application/json");
require_once "config.php";

$id = intval($_POST['notification_id'] ?? 0);

if(!$id){
    echo json_encode(["status"=>false,"message"=>"Notification ID required"]);
    exit;
}

$stmt = mysqli_prepare($conn,"UPDATE notifications SET is_read=1 WHERE id=?");
mysqli_stmt_bind_param($stmt,"i",$id);
mysqli_stmt_execute($stmt);

echo json_encode(["status"=>true]);
?>
