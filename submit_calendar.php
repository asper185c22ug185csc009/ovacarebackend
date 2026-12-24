<?php
header("Content-Type: application/json");
require_once "config.php";

$user_id = intval($_POST['user_id'] ?? 0);
$period_start = $_POST['period_start'] ?? '';
$period_end   = $_POST['period_end'] ?? '';
$ovulation_start = $_POST['ovulation_start'] ?? '';
$ovulation_end   = $_POST['ovulation_end'] ?? '';

if(!$user_id || !$period_start || !$period_end){
    echo json_encode(["success"=>false,"message"=>"Missing required fields"]);
    exit;
}

$monthStart = date('Y-m-01', strtotime($period_start));
$monthEnd   = date('Y-m-t', strtotime($period_start));

/* 🔎 check existing row for this user + month */
$check = mysqli_prepare($conn,"
    SELECT id FROM menstrual_calendar
    WHERE user_id=? AND period_start BETWEEN ? AND ?
");
mysqli_stmt_bind_param($check,"iss",$user_id,$monthStart,$monthEnd);
mysqli_stmt_execute($check);
mysqli_stmt_bind_result($check,$existing_id);
mysqli_stmt_fetch($check);
mysqli_stmt_close($check);

if($existing_id){

    /* 🔁 UPDATE */
    $stmt = mysqli_prepare($conn,"
        UPDATE menstrual_calendar SET
            period_start=?, period_end=?,
            ovulation_start=?, ovulation_end=?
        WHERE id=?
    ");

    mysqli_stmt_bind_param($stmt,"ssssi",
        $period_start,
        $period_end,
        $ovulation_start,
        $ovulation_end,
        $existing_id
    );

    mysqli_stmt_execute($stmt);

    if(mysqli_stmt_errno($stmt)){
        echo json_encode(["success"=>false,"message"=>mysqli_stmt_error($stmt)]);
        exit;
    }

    echo json_encode(["success"=>true,"message"=>"Cycle updated successfully"]);

} else {

    /* ➕ INSERT */
    $stmt = mysqli_prepare($conn,"
        INSERT INTO menstrual_calendar
        (user_id, period_start, period_end, ovulation_start, ovulation_end)
        VALUES (?,?,?,?,?)
    ");

    mysqli_stmt_bind_param($stmt,"issss",
        $user_id,
        $period_start,
        $period_end,
        $ovulation_start,
        $ovulation_end
    );

    mysqli_stmt_execute($stmt);

    if(mysqli_stmt_errno($stmt)){
        echo json_encode(["success"=>false,"message"=>mysqli_stmt_error($stmt)]);
        exit;
    }

    echo json_encode(["success"=>true,"message"=>"Cycle saved successfully"]);
}

mysqli_stmt_close($stmt);
?>
