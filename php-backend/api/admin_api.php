<?php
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
    $payload = JWT::authenticate();

    $stmtRole = $db->prepare("SELECT role FROM users WHERE id = ?");
    $stmtRole->execute([$payload['id']]);
    $currentUser = $stmtRole->fetch();
    if (!$currentUser || $currentUser['role'] !== 'admin') {
        throw new Exception("Forbidden", 403);
    }

    if ($action === 'get-users') {
        $stmt = $db->query("SELECT id, email, display_name, balance, role, created_at FROM users ORDER BY created_at DESC");
        echo json_encode(["success" => true, "data" => $stmt->fetchAll()]);

    } elseif ($action === 'update-balance') {
        $userId = (int)$data['userId'];
        $newBalance = (int)$data['newBalance'];
        $stmt = $db->prepare("UPDATE users SET balance = ? WHERE id = ?");
        $stmt->execute([$newBalance, $userId]);
        echo json_encode(["success" => true]);

    } elseif ($action === 'update-role') {
        $userId = (int)$data['userId'];
        $newRole = in_array($data['newRole'], ['user', 'ctv', 'admin']) ? $data['newRole'] : 'user';
        $stmt = $db->prepare("UPDATE users SET role = ? WHERE id = ?");
        $stmt->execute([$newRole, $userId]);
        echo json_encode(["success" => true]);

    } elseif ($action === 'get-settings') {
        $stmt = $db->query("SELECT * FROM settings");
        $settings = [];
        foreach ($stmt->fetchAll() as $row) {
            $settings[$row['key']] = $row['value'];
        }
        if (!isset($settings['ctv_discount_percent'])) {
            $settings['ctv_discount_percent'] = '30';
        }
        echo json_encode(["success" => true, "data" => $settings]);

    } elseif ($action === 'update-setting') {
        $key = preg_replace('/[^a-z_]/', '', $data['key']);
        $value = $data['value'];
        $stmt = $db->prepare("INSERT INTO settings (`key`, `value`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `value`=?");
        $stmt->execute([$key, $value, $value]);
        echo json_encode(["success" => true]);

    } elseif ($action === 'get-daily-revenue') {
        $days = min(max((int)($_GET['days'] ?? 7), 1), 90);
        $stmt = $db->prepare("SELECT SUM(amount) as total, DATE(created_at) as date FROM deposits WHERE status = 'CONFIRMED' AND created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY) GROUP BY DATE(created_at)");
        $stmt->execute([$days]);

        $results = [];
        foreach ($stmt->fetchAll() as $row) {
            $results[$row['date']] = (int)$row['total'];
        }

        $stats = [];
        for ($i = $days - 1; $i >= 0; $i--) {
            $date = date('Y-m-d', strtotime("-$i days"));
            $stats[] = [
                'date' => $date,
                'amount' => $results[$date] ?? 0,
                'label' => date('d/m', strtotime($date))
            ];
        }
        echo json_encode(["success" => true, "data" => $stats]);

    } else {
        throw new Exception("Unknown action", 404);
    }
} catch (Exception $e) {
    http_response_code($e->getCode() ?: 500);
    echo json_encode(["success" => false, "msg" => $e->getMessage()]);
}
