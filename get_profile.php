<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST");
header("Access-Control-Allow-Headers: Content-Type");

require_once "config.php";

// Get user_id from request
$user_id = $_POST['user_id'] ?? $_GET['user_id'] ?? '';

// Validation
if (empty($user_id) || !is_numeric($user_id)) {
    echo json_encode([
        "success" => false,
        "message" => "user_id is required and must be numeric"
    ]);
    exit;
}

try {
    // Fetch user basic information from users table
   $userQuery = "SELECT id, role, full_name, email, phone, profile FROM users WHERE id = ?";

    $stmt = mysqli_prepare($conn, $userQuery);
    
    if (!$stmt) {
        throw new Exception("Prepare failed: " . mysqli_error($conn));
    }
    
    mysqli_stmt_bind_param($stmt, "i", $user_id);
    mysqli_stmt_execute($stmt);
    $userResult = mysqli_stmt_get_result($stmt);
    
    if (!$user = mysqli_fetch_assoc($userResult)) {
        echo json_encode([
            "success" => false,
            "message" => "User not found"
        ]);
        exit;
    }
    
    mysqli_stmt_close($stmt);
    
    // Build profile image URL if available
    $profilePath = $user['profile'] ?? null;
$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$host = $_SERVER['HTTP_HOST'] ?? '';
$profileUrl = null;

if ($profilePath) {
    $profileUrl = ($host !== '')
        ? $protocol . '://' . $host . '/ovacare_api/' . ltrim($profilePath, '/')
        : $profilePath;
}


    // Fetch patient details (for Patient role)
    $patientDetails = null;
    
    if ($user['role'] === 'Patient') {
        $patientQuery = "SELECT id, name, age, height_cm, weight_kg, bmi, hip_cm, waist_cm, 
                                marital_status, children_count, other_diseases, created_at 
                         FROM patient_details 
                         WHERE user_id = ? 
                         ORDER BY created_at DESC 
                         LIMIT 1";
        
        $stmt = mysqli_prepare($conn, $patientQuery);
        
        if (!$stmt) {
            throw new Exception("Prepare failed: " . mysqli_error($conn));
        }
        
        mysqli_stmt_bind_param($stmt, "i", $user_id);
        mysqli_stmt_execute($stmt);
        $patientResult = mysqli_stmt_get_result($stmt);
        
        if ($patientData = mysqli_fetch_assoc($patientResult)) {
            // Format created_at to "Mon Year" format (e.g., "Jan 2025")
            $createdDate = new DateTime($patientData['created_at']);
            $patientSince = $createdDate->format('M Y');
            
            $patientDetails = [
                "id" => (int)$patientData['id'],
                "name" => $patientData['name'],
                "age" => (int)$patientData['age'],
                "height_cm" => (float)$patientData['height_cm'],
                "weight_kg" => (float)$patientData['weight_kg'],
                "bmi" => (float)$patientData['bmi'],
                "hip_cm" => (float)$patientData['hip_cm'],
                "waist_cm" => (float)$patientData['waist_cm'],
                "marital_status" => $patientData['marital_status'],
                "children_count" => $patientData['children_count'],
                "other_diseases" => $patientData['other_diseases'],
                "patient_since" => $patientSince
            ];
        }
        
        mysqli_stmt_close($stmt);
    }
    
    // Return success response
    echo json_encode([
        "success" => true,
        "message" => "Profile fetched successfully",
        "data" => [
            "user" => [
                "id" => (int)$user['id'],
                "role" => $user['role'],
                "full_name" => $user['full_name'],
                "email" => $user['email'],
                "phone" => $user['phone'],
                "profile_path" => $profilePath,
                "profile_url" => $profileUrl
            ],
            "patient_details" => $patientDetails
        ]
    ]);
    
} catch (Exception $e) {
    echo json_encode([
        "success" => false,
        "message" => "Error: " . $e->getMessage()
    ]);
} finally {
    mysqli_close($conn);
}
?>
