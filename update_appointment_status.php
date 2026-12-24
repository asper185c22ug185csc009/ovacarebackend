<?php
header("Content-Type: application/json");
require_once "config.php";

$doctor_id      = intval($_POST['doctor_id'] ?? 0);
$appointment_id = intval($_POST['appointment_id'] ?? 0);
$status         = $_POST['status'] ?? '';

if(!$doctor_id || !$appointment_id || !in_array($status,['accepted','rejected'])){
    echo json_encode(["success"=>false,"message"=>"Invalid input"]);
    exit;
}

$r = mysqli_prepare($conn,"SELECT role FROM users WHERE id=?");
mysqli_stmt_bind_param($r,"i",$doctor_id);
mysqli_stmt_execute($r);
mysqli_stmt_bind_result($r,$role);
mysqli_stmt_fetch($r);
mysqli_stmt_close($r);

if(strtolower(trim($role)) !== 'doctor'){
    echo json_encode(["success"=>false,"message"=>"Only doctor can update status"]);
    exit;
}

$stmt = mysqli_prepare($conn,"
    UPDATE appointments SET status=? WHERE id=?
");
mysqli_stmt_bind_param($stmt,"si",$status,$appointment_id);
mysqli_stmt_execute($stmt);
mysqli_stmt_close($stmt);

$get = mysqli_prepare($conn,"SELECT patient_id FROM appointments WHERE id=?");
mysqli_stmt_bind_param($get,"i",$appointment_id);
mysqli_stmt_execute($get);
mysqli_stmt_bind_result($get,$patient_id);
mysqli_stmt_fetch($get);
mysqli_stmt_close($get);

$msg = "Your appointment has been $status";

$n = mysqli_prepare($conn,"
    INSERT INTO notifications
    (sender_id, receiver_id, reference_id, message, type)
    VALUES (?, ?, ?, ?, 'appointment_status')
");
mysqli_stmt_bind_param($n,"iiis",$doctor_id,$patient_id,$appointment_id,$msg);
mysqli_stmt_execute($n);
mysqli_stmt_close($n);

echo json_encode(["success"=>true,"message"=>"Appointment $status"]);
?>
