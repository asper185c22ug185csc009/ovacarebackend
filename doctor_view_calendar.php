<?php
header("Content-Type: application/json");
require_once "config.php";

$user_id = intval($_POST['user_id'] ?? 0);
if(!$user_id){
    echo json_encode(["success"=>false,"message"=>"user_id required"]);
    exit;
}

$stmt = mysqli_prepare($conn,"
    SELECT period_start, period_end, ovulation_start, ovulation_end
    FROM menstrual_calendar
    WHERE user_id=?
    ORDER BY id DESC
    LIMIT 1
");

mysqli_stmt_bind_param($stmt,"i",$user_id);
mysqli_stmt_execute($stmt);
mysqli_stmt_bind_result($stmt,$pstart,$pend,$ostart,$oend);

if(mysqli_stmt_fetch($stmt)){
    echo json_encode([
        "success"=>true,
        "data"=>[
            "period_start"=>$pstart,
            "period_end"=>$pend,
            "ovulation_start"=>$ostart,
            "ovulation_end"=>$oend
        ]
    ]);
}else{
    echo json_encode(["success"=>false,"message"=>"No data found"]);
}

mysqli_stmt_close($stmt);
?>
