<?php
header('Content-Type: application/json');
require_once 'config.php';

/* ---------- READ INPUT ---------- */
$data = $_POST;
if(empty($data)){
    $raw = file_get_contents("php://input");
    $json = json_decode($raw,true);
    if($json) $data = $json;
}
if(empty($data)){
    $data = $_GET;
}

$doctor_id  = intval($data['doctor_id'] ?? 0);
$patient_id = intval($data['patient_id'] ?? 0);

if(!$doctor_id || !$patient_id){
    echo json_encode(["success"=>false,"message"=>"doctor_id and patient_id required"]);
    exit;
}

/* ---------- VERIFY DOCTOR ---------- */
$roleQ = mysqli_prepare($conn,"SELECT role FROM users WHERE id=? LIMIT 1");
mysqli_stmt_bind_param($roleQ,'i',$doctor_id);
mysqli_stmt_execute($roleQ);
mysqli_stmt_bind_result($roleQ,$role);
mysqli_stmt_fetch($roleQ);
mysqli_stmt_close($roleQ);

if(strtolower($role)!='doctor'){
    echo json_encode(["success"=>false,"message"=>"Only doctors can view progress"]);
    exit;
}

/* ---------- VERIFY PATIENT ---------- */
$patQ = mysqli_prepare($conn,"SELECT role FROM users WHERE id=? LIMIT 1");
mysqli_stmt_bind_param($patQ,'i',$patient_id);
mysqli_stmt_execute($patQ);
mysqli_stmt_bind_result($patQ,$patRole);
mysqli_stmt_fetch($patQ);
mysqli_stmt_close($patQ);

if(strtolower($patRole)!='patient'){
    echo json_encode(["success"=>false,"message"=>"Target user is not patient"]);
    exit;
}

/* ---------- DAILY STATS ---------- */
$statQ = mysqli_prepare($conn,"
    SELECT steps, calories, sleep_hours, exercise_minutes
    FROM daily_progress
    WHERE user_id = ?
    ORDER BY entry_date DESC
    LIMIT 1
");
mysqli_stmt_bind_param($statQ,'i',$patient_id);
mysqli_stmt_execute($statQ);
mysqli_stmt_bind_result($statQ,$steps,$calories,$sleep,$exercise);
mysqli_stmt_fetch($statQ);
mysqli_stmt_close($statQ);

/* ---------- BODY DETAILS ---------- */
$bodyQ = mysqli_prepare($conn,"
    SELECT weight_kg, height_cm
    FROM patient_details
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT 1
");
mysqli_stmt_bind_param($bodyQ,'i',$patient_id);
mysqli_stmt_execute($bodyQ);
mysqli_stmt_bind_result($bodyQ,$weight,$height);
mysqli_stmt_fetch($bodyQ);
mysqli_stmt_close($bodyQ);

/* ---------- OUTPUT ---------- */
echo json_encode([
    "success"=>true,
    "stats"=>[
        "steps"=>$steps ?? 0,
        "calories"=>$calories ?? 0,
        "sleep_hours"=>$sleep ?? 0,
        "exercise_minutes"=>$exercise ?? 0,
        "weight"=>$weight ?? 0,
        "height"=>$height ?? 0
    ]
]);
