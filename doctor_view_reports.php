<?php
header('Content-Type: application/json');
require_once 'config.php';

/* READ FROM POST, JSON, OR GET */
$data = $_POST;

if (empty($data)) {
    $raw = file_get_contents("php://input");
    $json = json_decode($raw, true);
    if ($json) $data = $json;
}

if (empty($data)) {
    $data = $_GET;   // <-- THIS WAS MISSING
}

$doctor_id  = intval($data['doctor_id'] ?? 0);
$patient_id = intval($data['patient_id'] ?? 0);

if (!$doctor_id || !$patient_id) {
    echo json_encode(["success"=>false,"data"=>[],"message"=>"doctor_id and patient_id required"]);
    exit;
}

/* Verify doctor */
$stmtRole = mysqli_prepare($conn,"SELECT role FROM users WHERE id=? LIMIT 1");
mysqli_stmt_bind_param($stmtRole,'i',$doctor_id);
mysqli_stmt_execute($stmtRole);
mysqli_stmt_bind_result($stmtRole,$role);
mysqli_stmt_fetch($stmtRole);
mysqli_stmt_close($stmtRole);

if(strtolower(trim($role))!='doctor'){
    echo json_encode(["success"=>false,"data"=>[],"message"=>"Access denied"]);
    exit;
}

/* Fetch reports */
$stmt = mysqli_prepare($conn,"
    SELECT r.id,r.file_name,r.file_path,r.file_size,r.file_type,r.status,r.upload_date
    FROM reports r
    JOIN users u ON u.id = r.user_id
    WHERE u.id = ?
    ORDER BY r.upload_date DESC
");
mysqli_stmt_bind_param($stmt,'i',$patient_id);
mysqli_stmt_execute($stmt);
mysqli_stmt_bind_result($stmt,$id,$file_name,$file_path,$file_size,$file_type,$status,$upload_date);

$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS']!='off') ? 'https' : 'http';
$host = $_SERVER['HTTP_HOST'];
$base = $protocol . '://' . $host . '/ovacare_api/';

$rows = [];
while(mysqli_stmt_fetch($stmt)){
    $cleanPath = ltrim($file_path, '/');
    $file_url  = $base . $cleanPath;

    $rows[] = [
        "id"=>$id,
        "file_name"=>$file_name,
        "file_path"=>$file_path,
        "file_url"=>$file_url,
        "file_size"=>$file_size,
        "file_type"=>$file_type,
        "status"=>$status,
        "upload_date"=>$upload_date
    ];
}

mysqli_stmt_close($stmt);

/* ALWAYS return data key */
echo json_encode([
    "success"=>true,
    "data"=>$rows
]);
