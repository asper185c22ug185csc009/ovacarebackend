<?php
header('Content-Type: application/json');
require_once 'config.php';

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!$data) {
    $data = $_GET ?: $_POST;
}

$doctor_id = isset($data['doctor_id']) ? intval($data['doctor_id']) : null;
$status = isset($data['status']) ? $data['status'] : null; // optional filter: pending/accepted/rejected

if (!$doctor_id) {
    echo json_encode(["success" => false, "message" => "Provide 'doctor_id'."]);
    exit;
}

// Verify doctor
$stmt = mysqli_prepare($conn, "SELECT role FROM users WHERE id = ? LIMIT 1");
mysqli_stmt_bind_param($stmt, 'i', $doctor_id);
mysqli_stmt_execute($stmt);
mysqli_stmt_bind_result($stmt, $role);
if (!mysqli_stmt_fetch($stmt)) {
    mysqli_stmt_close($stmt);
    echo json_encode(["success" => false, "message" => "Doctor not found."]);
    exit;
}
mysqli_stmt_close($stmt);
if (strtolower(trim($role)) !== 'doctor') {
    echo json_encode(["success" => false, "message" => "Only doctors can use this endpoint."]);
    exit;
}

// Fetch appointments
if ($status && in_array($status, ['pending', 'accepted', 'rejected'])) {
    $stmt = mysqli_prepare($conn, "SELECT a.id, a.patient_id, u.full_name, u.email, a.appointment_date, a.appointment_time, a.status, a.notes, a.created_at FROM appointments a LEFT JOIN users u ON a.patient_id = u.id WHERE a.doctor_id = ? AND a.status = ? ORDER BY a.appointment_date ASC, a.appointment_time ASC");
    mysqli_stmt_bind_param($stmt, 'is', $doctor_id, $status);
} else {
    $stmt = mysqli_prepare($conn, "SELECT a.id, a.patient_id, u.full_name, u.email, a.appointment_date, a.appointment_time, a.status, a.notes, a.created_at FROM appointments a LEFT JOIN users u ON a.patient_id = u.id WHERE a.doctor_id = ? ORDER BY a.appointment_date ASC, a.appointment_time ASC");
    mysqli_stmt_bind_param($stmt, 'i', $doctor_id);
}

if (!$stmt) {
    echo json_encode(["success" => false, "message" => "DB prepare failed", "error" => mysqli_error($conn)]);
    exit;
}
mysqli_stmt_execute($stmt);
mysqli_stmt_bind_result($stmt, $id, $patient_id, $patient_name, $patient_email, $appointment_date, $appointment_time, $appointment_status, $notes, $created_at);

$rows = [];
while (mysqli_stmt_fetch($stmt)) {
    $rows[] = [
        'id' => $id,
        'patient_id' => intval($patient_id),
        'patient_name' => $patient_name,
        'patient_email' => $patient_email,
        'appointment_date' => $appointment_date,
        'appointment_time' => $appointment_time,
        'status' => $appointment_status,
        'notes' => $notes,
        'created_at' => $created_at
    ];
}
mysqli_stmt_close($stmt);

echo json_encode(["success" => true, "data" => $rows]);

?>
