<?php
header("Content-Type: application/json");
require_once "config.php";

$user_id = intval($_POST['user_id'] ?? 0);
if (!$user_id) {
    echo json_encode(["status"=>false,"message"=>"User ID required"]);
    exit;
}

$r = mysqli_prepare($conn,"SELECT role FROM users WHERE id=?");
mysqli_stmt_bind_param($r,"i",$user_id);
mysqli_stmt_execute($r);
mysqli_stmt_bind_result($r,$role);
if(!mysqli_stmt_fetch($r)){
    mysqli_stmt_close($r);
    echo json_encode(["status"=>false,"message"=>"User not found"]);
    exit;
}
mysqli_stmt_close($r);

$role = strtolower(trim($role));

if ($role === 'doctor') {

    $stmt = mysqli_prepare($conn,"
        SELECT n.id,n.sender_id,n.receiver_id,n.type,n.reference_id,
               n.message,n.is_read,n.created_at,
               IFNULL(u.full_name,'') AS sender_name
        FROM notifications n
        LEFT JOIN users u ON u.id = n.sender_id
        WHERE n.receiver_id = ? AND n.type='appointment_request'
        ORDER BY n.id DESC
    ");
} else {

    $stmt = mysqli_prepare($conn,"
        SELECT n.id,n.sender_id,n.receiver_id,n.type,n.reference_id,
               n.message,n.is_read,n.created_at,
               IFNULL(u.full_name,'') AS sender_name
        FROM notifications n
        LEFT JOIN users u ON u.id = n.sender_id
        WHERE n.receiver_id = ? AND n.type='appointment_status'
        ORDER BY n.id DESC
    ");
}

mysqli_stmt_bind_param($stmt,"i",$user_id);
mysqli_stmt_execute($stmt);
$res = mysqli_stmt_get_result($stmt);

$list = [];
while($row = mysqli_fetch_assoc($res)){
    $list[] = [
        "id" => (int)$row['id'],
        "sender_id" => (int)$row['sender_id'],
        "sender_name" => $row['sender_name'],
        "type" => $row['type'],
        "reference_id" => (int)$row['reference_id'],
        "message" => $row['message'],
        "is_read" => (bool)$row['is_read'],
        "created_at" => $row['created_at']
    ];
}

echo json_encode(["status"=>true,"notifications"=>$list]);
?>
