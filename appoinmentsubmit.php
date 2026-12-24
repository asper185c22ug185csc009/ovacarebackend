<?php
header("Content-Type: application/json");
require_once "config.php";

mysqli_begin_transaction($conn);

try {

    $patient_id = intval($_POST['patient_id'] ?? 0);
    $doctor_id  = intval($_POST['doctor_id'] ?? 0);
    $date       = trim($_POST['appointment_date'] ?? '');
    $time       = trim($_POST['appointment_time'] ?? '');
    $notes      = trim($_POST['notes'] ?? '');

    if (!$patient_id || !$doctor_id || !$date || !$time) {
        throw new Exception("Missing required fields");
    }

    function getRole($conn, $id) {
        $stmt = mysqli_prepare($conn, "SELECT role FROM users WHERE id=?");
        mysqli_stmt_bind_param($stmt, "i", $id);
        mysqli_stmt_execute($stmt);
        mysqli_stmt_bind_result($stmt, $role);
        if (!mysqli_stmt_fetch($stmt)) {
            mysqli_stmt_close($stmt);
            return '';
        }
        mysqli_stmt_close($stmt);
        return strtolower(trim((string)$role));
    }

    if (getRole($conn, $patient_id) !== 'patient') {
        throw new Exception("Invalid patient");
    }

    if (getRole($conn, $doctor_id) !== 'doctor') {
        throw new Exception("Invalid doctor");
    }

    /* ---- Doctor slot conflict ---- */
    $chk = mysqli_prepare($conn,"
        SELECT id FROM appointments 
        WHERE doctor_id=? AND appointment_date=? AND appointment_time=?
    ");
    mysqli_stmt_bind_param($chk,"iss",$doctor_id,$date,$time);
    mysqli_stmt_execute($chk);
    mysqli_stmt_store_result($chk);

    if(mysqli_stmt_num_rows($chk) > 0){
        throw new Exception("Doctor already has appointment at this time");
    }
    mysqli_stmt_close($chk);

    /* ---- Insert appointment ---- */
    $stmt = mysqli_prepare($conn,"
        INSERT INTO appointments (patient_id,doctor_id,appointment_date,appointment_time,notes)
        VALUES (?,?,?,?,?)
    ");
    mysqli_stmt_bind_param($stmt,"iisss",$patient_id,$doctor_id,$date,$time,$notes);
    if(!mysqli_stmt_execute($stmt)){
        throw new Exception("Failed to book appointment");
    }

    $appt_id = mysqli_insert_id($conn);
    mysqli_stmt_close($stmt);

    /* ---- Insert notification (no title) ---- */
    $msg = "Patient #$patient_id booked $date at $time";

    $n = mysqli_prepare($conn,"
        INSERT INTO notifications
        (sender_id, receiver_id, reference_id, message, type)
        VALUES (?, ?, ?, ?, 'appointment_request')
    ");
    mysqli_stmt_bind_param($n,"iiis",$patient_id,$doctor_id,$appt_id,$msg);
    if(!mysqli_stmt_execute($n)){
        throw new Exception("Notification insert failed");
    }
    mysqli_stmt_close($n);

    mysqli_commit($conn);

    echo json_encode(["status"=>true,"message"=>"Appointment booked successfully"]);

} catch (Throwable $e) {

    mysqli_rollback($conn);

    echo json_encode([
        "status"=>false,
        "message"=>$e->getMessage()
    ]);
}
?>
