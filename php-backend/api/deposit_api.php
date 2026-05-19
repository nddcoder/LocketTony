<?php
// php-backend/api/deposit_api.php
require_once __DIR__ . '/../Core/Database.php';
require_once __DIR__ . '/../Core/JWT.php';

header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(0); }

$action = isset($_GET['action']) ? $_GET['action'] : '';
$data = json_decode(file_get_contents('php://input'), true);
$db = Database::getInstance();

try {
    // Some endpoints don't need auth (e.g., check webhook). But basic deposit ops do.
    if ($action !== 'webhook') {
        $payload = JWT::authenticate();
        $userId = $payload['id'];
        $role = $payload['role'];
    }

    if ($action === 'create') {
        $amount = (int) $data['amount'];
        if ($amount <= 0) throw new Exception("Invalid amount", 400);

        $depositCode = str_pad(mt_rand(0, 99999999), 8, '0', STR_PAD_LEFT);

        $stmt = $db->prepare("INSERT INTO deposits (user_id, amount, deposit_code, status) VALUES (?, ?, ?, 'PENDING')");
        $stmt->execute([$userId, $amount, $depositCode]);
        
        echo json_encode(["success" => true, "id" => $db->lastInsertId(), "depositCode" => $depositCode, "amount" => $amount]);
        
    } elseif ($action === 'list-mine') {
        $stmt = $db->prepare("SELECT * FROM deposits WHERE user_id = ? ORDER BY created_at DESC");
        $stmt->execute([$userId]);
        $deposits = $stmt->fetchAll();
        
        echo json_encode(["success" => true, "data" => $deposits]);

    } elseif ($action === 'list-all') {
        if ($role !== 'admin') throw new Exception("Forbidden: Admin only", 403);
        
        $stmt = $db->query("
            SELECT d.*, u.email as user_email, u.display_name as user_name 
            FROM deposits d 
            LEFT JOIN users u ON d.user_id = u.id 
            ORDER BY d.created_at DESC
        ");
        $deposits = $stmt->fetchAll();
        
        echo json_encode(["success" => true, "data" => $deposits]);
        
    } elseif ($action === 'confirm') {
        if ($role !== 'admin') throw new Exception("Forbidden: Admin only", 403);
        
        $depositId = $data['depositId'];
        
        $db->beginTransaction();
        try {
            $stmt = $db->prepare("SELECT * FROM deposits WHERE id = ? FOR UPDATE");
            $stmt->execute([$depositId]);
            $deposit = $stmt->fetch();
            
            if (!$deposit) throw new Exception("Deposit not found", 404);
            if ($deposit['status'] === 'CONFIRMED') throw new Exception("Already confirmed", 400);
            
            // Update deposit
            $updateDep = $db->prepare("UPDATE deposits SET status='CONFIRMED', confirmed_at=CURRENT_TIMESTAMP WHERE id=?");
            $updateDep->execute([$depositId]);
            
            // Update user balance
            $updateUser = $db->prepare("UPDATE users SET balance = balance + ? WHERE id = ?");
            $updateUser->execute([$deposit['amount'], $deposit['user_id']]);
            
            $db->commit();
            echo json_encode(["success" => true]);
        } catch (Exception $ex) {
            $db->rollBack();
            throw $ex;
        }
        
    } elseif ($action === 'status') {
        $depositCode = $_GET['code'] ?? '';
        $stmt = $db->prepare("SELECT status FROM deposits WHERE deposit_code = ?");
        $stmt->execute([$depositCode]);
        $status = $stmt->fetchColumn();
        
        echo json_encode(["success" => true, "status" => $status]);
        
    } elseif ($action === 'verify-deposit') {
        $depositCode = $_GET['code'] ?? '';
        if (!$depositCode) throw new Exception("Deposit code required", 400);

        // Fetch deposit
        $stmt = $db->prepare("SELECT * FROM deposits WHERE deposit_code = ? AND status = 'PENDING'");
        $stmt->execute([$depositCode]);
        $deposit = $stmt->fetch();
        if (!$deposit) {
            // Already confirmed or not found
            $stmtStatus = $db->prepare("SELECT status FROM deposits WHERE deposit_code = ?");
            $stmtStatus->execute([$depositCode]);
            $status = $stmtStatus->fetchColumn();
            echo json_encode(["success" => true, "status" => $status]);
            exit;
        }

        require_once __DIR__ . '/../Config.php';
        $token = Config::get('DVSTEAM_MB_TOKEN');
        if (empty($token)) throw new Exception("Payment gateway not configured", 500);

        $ch = curl_init('https://api.dvsteam.vn/api/historymbbank/' . $token);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
        curl_setopt($ch, CURLOPT_TIMEOUT, 10);
        $response = curl_exec($ch);
        curl_close($ch);

        $data = json_decode($response, true);
        $isPaid = false;

        if (isset($data['TranList']) && is_array($data['TranList'])) {
            foreach ($data['TranList'] as $tx) {
                $credit = isset($tx['creditAmount']) ? (float)$tx['creditAmount'] : (isset($tx['amount']) ? (float)$tx['amount'] : 0);
                $desc = isset($tx['description']) ? strtolower($tx['description']) : (isset($tx['content']) ? strtolower($tx['content']) : '');
                
                // Sanitize both: remove all non-alphanumeric to be safe with spaces/dots
                $cleanDesc = preg_replace('/[^a-z0-9]/', '', $desc);
                $cleanExpected = preg_replace('/[^a-z0-9]/', '', 'locketonion' . strtolower($depositCode));

                if ($credit >= (float)$deposit['amount'] && strpos($cleanDesc, $cleanExpected) !== false) {
                    $isPaid = true;
                    break;
                }
            }
        }

        if ($isPaid) {
            $db->beginTransaction();
            try {
                // Re-verify status with lock
                $stmtLock = $db->prepare("SELECT id, status FROM deposits WHERE id = ? FOR UPDATE");
                $stmtLock->execute([$deposit['id']]);
                $fresh = $stmtLock->fetch();
                
                if ($fresh && $fresh['status'] === 'PENDING') {
                    // Update deposit
                    $updateDep = $db->prepare("UPDATE deposits SET status='CONFIRMED', confirmed_at=CURRENT_TIMESTAMP WHERE id=?");
                    $updateDep->execute([$deposit['id']]);
                    
                    // Update user balance
                    $updateUser = $db->prepare("UPDATE users SET balance = balance + ? WHERE id = ?");
                    $updateUser->execute([$deposit['amount'], $deposit['user_id']]);
                    
                    $db->commit();
                    echo json_encode(["success" => true, "status" => "CONFIRMED"]);
                } else {
                    $db->rollBack();
                    echo json_encode(["success" => true, "status" => $fresh['status'] ?? 'UNKNOWN']);
                }
            } catch (Exception $ex) {
                $db->rollBack();
                throw $ex;
            }
        } else {
            echo json_encode(["success" => true, "status" => "PENDING"]);
        }
    } else {
        throw new Exception("Unknown action", 404);
    }
} catch (Exception $e) {
    $code = $e->getCode() ?: 500;
    http_response_code($code);
    echo json_encode(["success" => false, "msg" => $e->getMessage()]);
}
