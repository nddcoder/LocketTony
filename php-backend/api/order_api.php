<?php
// php-backend/api/order_api.php
require_once __DIR__ . '/../Core/Database.php';
require_once __DIR__ . '/../Core/JWT.php';

header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$action = isset($_GET['action']) ? $_GET['action'] : '';
$data = json_decode(file_get_contents('php://input'), true);
$db = Database::getInstance();

try {
    $payload = JWT::authenticate();
    $userId = $payload['id'];
    $role = $payload['role'];

    if ($action === 'purchase') {
        // Atomic purchase: check balance, deduct, create order
        $productName = $data['productName'] ?? '';
        $productId = $data['productId'] ?? 0;

        if (!$productName)
            throw new Exception("Thiếu thông tin sản phẩm", 400);

        // Get product price
        $stmt = $db->prepare("SELECT * FROM products WHERE id = ?");
        $stmt->execute([$productId]);
        $product = $stmt->fetch();
        if (!$product)
            throw new Exception("Gói không tồn tại", 404);

        // Get user info (fresh from DB)
        $stmt = $db->prepare("SELECT * FROM users WHERE id = ?");
        $stmt->execute([$userId]);
        $user = $stmt->fetch();
        if (!$user)
            throw new Exception("User not found", 404);

        // Calculate final price based on role
        $originalPrice = (int) $product['price'];
        $finalPrice = $originalPrice;

        if ($user['role'] === 'admin') {
            $finalPrice = 0;
        } elseif ($user['role'] === 'ctv') {
            // Get CTV discount
            $stmtSetting = $db->prepare("SELECT value FROM settings WHERE `key` = 'ctv_discount_percent'");
            $stmtSetting->execute();
            $settingRow = $stmtSetting->fetch();
            $discount = $settingRow ? (int) $settingRow['value'] : 30;
            $finalPrice = (int) round($originalPrice * (100 - $discount) / 100);
        }

        // Check balance
        if ((int) $user['balance'] < $finalPrice) {
            throw new Exception("INSUFFICIENT_BALANCE", 400);
        }

        $db->beginTransaction();
        try {
            // Deduct balance
            if ($finalPrice > 0) {
                $stmt = $db->prepare("UPDATE users SET balance = balance - ? WHERE id = ? AND balance >= ?");
                $stmt->execute([$finalPrice, $userId, $finalPrice]);

                if ($stmt->rowCount() === 0) {
                    throw new Exception("INSUFFICIENT_BALANCE", 400);
                }
            }

            // Create order
            $orderCode = str_pad(mt_rand(0, 99999999), 8, '0', STR_PAD_LEFT);
            $stmt = $db->prepare("INSERT INTO orders (order_code, user_id, product_name, amount, customer_email, status) VALUES (?, ?, ?, ?, ?, 'PAID')");
            $stmt->execute([$orderCode, $userId, $product['name'], $finalPrice, $user['email']]);
            $orderId = $db->lastInsertId();

            $db->commit();

            echo json_encode([
                "success" => true,
                "id" => $orderId,
                "orderCode" => $orderCode,
                "amount" => $finalPrice
            ]);
        } catch (Exception $ex) {
            $db->rollBack();
            throw $ex;
        }

    } elseif ($action === 'create') {
        $productName = $data['productName'];
        $amount = $data['amount'];
        $customerEmail = $data['customerEmail'];

        $orderCode = str_pad(mt_rand(0, 99999999), 8, '0', STR_PAD_LEFT);

        $stmt = $db->prepare("INSERT INTO orders (order_code, user_id, product_name, amount, customer_email, status) VALUES (?, ?, ?, ?, ?, 'PENDING')");
        $stmt->execute([$orderCode, $userId, $productName, $amount, $customerEmail]);

        echo json_encode(["success" => true, "id" => $db->lastInsertId(), "orderCode" => $orderCode]);

    } elseif ($action === 'list-mine') {
        $stmt = $db->prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC");
        $stmt->execute([$userId]);
        $orders = $stmt->fetchAll();

        echo json_encode(["success" => true, "data" => $orders]);

    } elseif ($action === 'get') {
        $orderCode = $_GET['code'] ?? '';
        $stmt = $db->prepare("SELECT * FROM orders WHERE order_code = ?");
        $stmt->execute([$orderCode]);
        $order = $stmt->fetch();

        if (!$order)
            throw new Exception("Order not found", 404);

        // Check permission
        if ($role !== 'admin' && $order['user_id'] != $userId) {
            throw new Exception("Forbidden", 403);
        }

        echo json_encode(["success" => true, "data" => $order]);

    } elseif ($action === 'list-all') {
        if ($role !== 'admin')
            throw new Exception("Forbidden: Admin only", 403);

        $stmt = $db->query("
            SELECT o.*, u.email as user_email, u.display_name as user_name 
            FROM orders o 
            LEFT JOIN users u ON o.user_id = u.id 
            ORDER BY o.created_at DESC
        ");
        $orders = $stmt->fetchAll();

        echo json_encode(["success" => true, "data" => $orders]);

    } elseif ($action === 'save-username') {
        $orderId = $data['orderId'];
        $locketUsername = $data['locketUsername'];
        $locketLink = $data['locketLink'] ?? null;

        $db->beginTransaction();
        try {
            // Update order
            $stmt = $db->prepare("UPDATE orders SET locket_username = ?, upgrade_status = 'ACTIVE' WHERE id = ? AND user_id = ?");
            $stmt->execute([$locketUsername, $orderId, $userId]);

            $stmt2 = $db->prepare("INSERT INTO locket_upgrades (order_id, user_id, locket_username, status) VALUES (?, ?, ?, 'ACTIVE')");
            $stmt2->execute([$orderId, $userId, $locketUsername]);

            $db->commit();

            // Call internal Python API to enqueue the upgrade securely
            $ch = curl_init('http://127.0.0.1:5000/api/upgrade');
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 5);
            curl_setopt($ch, CURLOPT_TIMEOUT, 30);
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                'Content-Type: application/json',
                'X-Internal-Key: LocketOnionSecret2026'
            ]);
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(['username' => $locketUsername]));
            $resp = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);

            $pyResponse = json_decode($resp, true);

            if ($httpCode !== 200 || !isset($pyResponse['success']) || !$pyResponse['success']) {
                $errorMsg = $pyResponse['error'] ?? 'Internal upgrade error';
                echo json_encode(["success" => false, "msg" => $errorMsg]);
                exit;
            }

            echo json_encode([
                "success" => true,
                "upgradeData" => $pyResponse
            ]);
        } catch (Exception $ex) {
            $db->rollBack();
            throw $ex;
        }
    } elseif ($action === 'reupgrade') {
        $locketUsername = $data['username'];

        // Ensure the user actually has an active upgrade or a recent order for this username
        $stmt = $db->prepare("SELECT id FROM locket_upgrades WHERE user_id = ? AND locket_username = ? LIMIT 1");
        $stmt->execute([$userId, $locketUsername]);

        if (!$stmt->fetch()) {
            echo json_encode(["success" => false, "msg" => "Không tìm thấy gói nào phù hợp để up lại"]);
            exit;
        }

        // Call internal Python API to enqueue the upgrade securely
        $ch = curl_init('http://127.0.0.1:5000/api/upgrade');
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 5);
        curl_setopt($ch, CURLOPT_TIMEOUT, 30);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: application/json',
            'X-Internal-Key: LocketOnionSecret2026'
        ]);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(['username' => $locketUsername]));
        $resp = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $pyResponse = json_decode($resp, true);

        if ($httpCode !== 200 || !isset($pyResponse['success']) || !$pyResponse['success']) {
            $errorMsg = $pyResponse['error'] ?? 'Internal upgrade error';
            echo json_encode(["success" => false, "msg" => $errorMsg]);
            exit;
        }

        echo json_encode([
            "success" => true,
            "upgradeData" => $pyResponse
        ]);

    } elseif ($action === 'update-status') {
        if ($role !== 'admin')
            throw new Exception("Forbidden: Admin only", 403);

        $orderId = $data['orderId'];
        $status = $data['status'];

        $paidAt = ($status === 'PAID') ? date('Y-m-d H:i:s') : null;

        if ($paidAt) {
            $stmt = $db->prepare("UPDATE orders SET status=?, paid_at=? WHERE id=?");
            $stmt->execute([$status, $paidAt, $orderId]);
        } else {
            $stmt = $db->prepare("UPDATE orders SET status=? WHERE id=?");
            $stmt->execute([$status, $orderId]);
        }

        echo json_encode(["success" => true]);

    } elseif ($action === 'verify-payment') {
        $orderCode = $_GET['code'] ?? '';
        if (!$orderCode)
            throw new Exception("Order code required", 400);

        // Fetch order to get amount
        $stmt = $db->prepare("SELECT * FROM orders WHERE order_code = ? AND status = 'PENDING'");
        $stmt->execute([$orderCode]);
        $order = $stmt->fetch();
        if (!$order) {
            // Already paid or not found
            echo json_encode(["success" => true, "status" => "PAID"]);
            exit;
        }

        require_once __DIR__ . '/../Config.php';
        $token = Config::get('DVSTEAM_MB_TOKEN');
        if (empty($token))
            throw new Exception("Payment gateway not configured", 500);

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
                // Handle different possible key names from MB bank API responses
                $credit = isset($tx['creditAmount']) ? (float) $tx['creditAmount'] : (isset($tx['amount']) ? (float) $tx['amount'] : 0);
                $desc = isset($tx['description']) ? strtolower($tx['description']) : (isset($tx['content']) ? strtolower($tx['content']) : '');

                $cleanDesc = preg_replace('/[^a-z0-9]/', '', $desc);
                $cleanExpected = preg_replace('/[^a-z0-9]/', '', 'locketonion' . strtolower($orderCode));

                if ($credit >= (float) $order['amount'] && strpos($cleanDesc, $cleanExpected) !== false) {
                    $isPaid = true;
                    break;
                }
            }
        }

        if ($isPaid) {
            $paidAt = date('Y-m-d H:i:s');
            $stmt = $db->prepare("UPDATE orders SET status='PAID', paid_at=? WHERE id=?");
            $stmt->execute([$paidAt, $order['id']]);
            echo json_encode(["success" => true, "status" => "PAID"]);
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
