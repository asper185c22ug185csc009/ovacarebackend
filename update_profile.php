<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST");
header("Access-Control-Allow-Headers: Content-Type");

require_once "config.php";

// Get user_id from POST
$user_id = $_POST['user_id'] ?? '';

if (empty($user_id) || !is_numeric($user_id)) {
    echo json_encode([
        "success" => false,
        "message" => "user_id is required and must be numeric"
    ]);
    exit;
}

try {
    // Verify user exists
    $userQuery = "SELECT id, role FROM users WHERE id = ?";
    $stmt = mysqli_prepare($conn, $userQuery);
    if (!$stmt) throw new Exception("Prepare failed: " . mysqli_error($conn));

    mysqli_stmt_bind_param($stmt, "i", $user_id);
    mysqli_stmt_execute($stmt);
    $userResult = mysqli_stmt_get_result($stmt);

    if (!mysqli_fetch_assoc($userResult)) {
        echo json_encode([
            "success" => false,
            "message" => "User not found"
        ]);
        exit;
    }
    mysqli_stmt_close($stmt);

    // Update basic user info
    $full_name = $_POST['full_name'] ?? null;
    $email = $_POST['email'] ?? null;
    $phone = $_POST['phone'] ?? null;

    if ($full_name || $email || $phone) {
        $updates = [];
        $params = [];
        $types = "";

        if ($full_name) {
            $updates[] = "full_name = ?";
            $params[] = $full_name;
            $types .= "s";
        }
        if ($email) {
            $updates[] = "email = ?";
            $params[] = $email;
            $types .= "s";
        }
        if ($phone) {
            $updates[] = "phone = ?";
            $params[] = $phone;
            $types .= "s";
        }

        if (!empty($updates)) {
            $updateQuery = "UPDATE users SET " . implode(", ", $updates) . " WHERE id = ?";
            $stmt = mysqli_prepare($conn, $updateQuery);
            if (!$stmt) throw new Exception("Prepare failed: " . mysqli_error($conn));

            $params[] = $user_id;
            $types .= "i";
            mysqli_stmt_bind_param($stmt, $types, ...$params);
            mysqli_stmt_execute($stmt);
            mysqli_stmt_close($stmt);
        }
    }

    // Handle file upload
    $profileImagePath = null;
    if (isset($_FILES['profile_image']) && $_FILES['profile_image']['error'] === UPLOAD_ERR_OK) {
        $file = $_FILES['profile_image'];
        $uploadDir = "uploads/profile_images/";

        // Create directory if it doesn't exist
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }

        // Validate file
        $allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mimeType = finfo_file($finfo, $file['tmp_name']);
        finfo_close($finfo);

        if (!in_array($mimeType, $allowedMimes)) {
            throw new Exception("Invalid file type. Only JPEG, PNG, GIF, and WebP images allowed.");
        }

        if ($file['size'] > 5 * 1024 * 1024) { // 5MB max
            throw new Exception("File size exceeds 5MB limit.");
        }

        // Generate unique filename
        $ext = pathinfo($file['name'], PATHINFO_EXTENSION);
        $filename = "user_" . $user_id . "_" . time() . "." . $ext;
        $filepath = $uploadDir . $filename;

        // Move uploaded file
        if (!move_uploaded_file($file['tmp_name'], $filepath)) {
            throw new Exception("Failed to save uploaded file.");
        }

        $profileImagePath = $filepath;

        // Update profile image path in users table
        $profileQuery = "UPDATE users SET profile = ? WHERE id = ?";
        $stmt = mysqli_prepare($conn, $profileQuery);
        if (!$stmt) throw new Exception("Prepare failed: " . mysqli_error($conn));

        mysqli_stmt_bind_param($stmt, "si", $profileImagePath, $user_id);
        mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);
    }

    // Update patient details if role is Patient
    if ($_POST['age'] !== null || $_POST['height_cm'] !== null || $_POST['weight_kg'] !== null || $_POST['blood_type'] !== null) {
        $age = $_POST['age'] ?? null;
        $height_cm = $_POST['height_cm'] ?? null;
        $weight_kg = $_POST['weight_kg'] ?? null;
        $blood_type = $_POST['blood_type'] ?? null;

        // Check if patient details exist
        $checkQuery = "SELECT id FROM patient_details WHERE user_id = ?";
        $stmt = mysqli_prepare($conn, $checkQuery);
        mysqli_stmt_bind_param($stmt, "i", $user_id);
        mysqli_stmt_execute($stmt);
        $checkResult = mysqli_stmt_get_result($stmt);
        $patientExists = mysqli_fetch_assoc($checkResult);
        mysqli_stmt_close($stmt);

        if ($patientExists) {
            // Update existing patient details
            $updates = [];
            $params = [];
            $types = "";

            if ($age !== null) {
                $updates[] = "age = ?";
                $params[] = (int)$age;
                $types .= "i";
            }
            if ($height_cm !== null) {
                $updates[] = "height_cm = ?";
                $params[] = (float)$height_cm;
                $types .= "d";
            }
            if ($weight_kg !== null) {
                $updates[] = "weight_kg = ?";
                $params[] = (float)$weight_kg;
                $types .= "d";
            }
            if ($blood_type !== null) {
                $updates[] = "blood_type = ?";
                $params[] = $blood_type;
                $types .= "s";
            }

            if (!empty($updates)) {
                $updateQuery = "UPDATE patient_details SET " . implode(", ", $updates) . " WHERE user_id = ?";
                $stmt = mysqli_prepare($conn, $updateQuery);
                if (!$stmt) throw new Exception("Prepare failed: " . mysqli_error($conn));

                $params[] = $user_id;
                $types .= "i";
                mysqli_stmt_bind_param($stmt, $types, ...$params);
                mysqli_stmt_execute($stmt);
                mysqli_stmt_close($stmt);
            }
        }
    }

    echo json_encode([
        "success" => true,
        "message" => "Profile updated successfully",
        "data" => [
            "user_id" => (int)$user_id,
            "profile_image" => $profileImagePath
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
