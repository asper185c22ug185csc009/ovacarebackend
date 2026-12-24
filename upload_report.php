<?php
ob_start();
error_reporting(E_ALL);
ini_set('display_errors', 0);

header("Content-Type: application/json");
require_once "config.php";

/* ---------- Read input ---------- */
$user_id = intval($_POST['user_id'] ?? 0);
if(!$user_id){
    ob_clean();
    echo json_encode(["success"=>false,"message"=>"user_id required"]);
    exit;
}

/* ---------- Check patient ---------- */
$stmt = mysqli_prepare($conn,"SELECT role FROM users WHERE id=?");
mysqli_stmt_bind_param($stmt,'i',$user_id);
mysqli_stmt_execute($stmt);
mysqli_stmt_bind_result($stmt,$role);
mysqli_stmt_fetch($stmt);
mysqli_stmt_close($stmt);

if(strtolower($role)!='patient'){
    ob_clean();
    echo json_encode(["success"=>false,"message"=>"Only patients can upload reports"]);
    exit;
}

/* ---------- Check file ---------- */
if(!isset($_FILES['report'])){
    ob_clean();
    echo json_encode(["success"=>false,"message"=>"File field must be named 'report'"]);
    exit;
}

$file = $_FILES['report'];
if($file['error']!==UPLOAD_ERR_OK){
    ob_clean();
    echo json_encode(["success"=>false,"message"=>"Upload failed"]);
    exit;
}

/* ---------- Paths ---------- */
$diskDir = __DIR__."/uploads/reports/";
$webDir  = "uploads/reports/";

if(!is_dir($diskDir)) mkdir($diskDir,0755,true);

/* ---------- Validate file ---------- */
$allowed = ['application/pdf','image/jpeg','image/png','image/webp'];
$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mime  = finfo_file($finfo,$file['tmp_name']);
finfo_close($finfo);

if(!in_array($mime,$allowed)){
    ob_clean();
    echo json_encode(["success"=>false,"message"=>"Invalid file type"]);
    exit;
}

/* ---------- Save file ---------- */
$ext = pathinfo($file['name'],PATHINFO_EXTENSION);
$filename = "report_{$user_id}_".time().".".$ext;

$diskPath = $diskDir.$filename;
$webPath  = $webDir.$filename;

move_uploaded_file($file['tmp_name'],$diskPath);

/* ---------- Save DB ---------- */
$stmt = mysqli_prepare($conn,"
INSERT INTO reports(user_id,file_name,file_path,file_size,file_type,upload_date)
VALUES(?,?,?,?,?,NOW())
");
mysqli_stmt_bind_param($stmt,'issis',
    $user_id,
    $file['name'],
    $webPath,
    $file['size'],
    $mime
);
mysqli_stmt_execute($stmt);
mysqli_stmt_close($stmt);

/* ---------- Clean JSON Output ---------- */
ob_clean();
echo json_encode([
    "success"=>true,
    "message"=>"Report uploaded successfully"
]);
exit;
