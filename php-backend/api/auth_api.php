<?php
require_once __DIR__ . '/../Core/Database.php';
require_once __DIR__ . '/../Core/JWT.php';

header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(0); }

$action = isset($_GET['action']) ? $_GET['action'] : '';
$data = json_decode(file_get_contents('php://input'), true);

try {
    $db = Database::getInstance();

    if ($action === 'login') {
        $email = filter_var(trim($data['email'] ?? ''), FILTER_SANITIZE_EMAIL);
        $password = $data['password'] ?? '';

        if (!$email || !$password) {
            throw new Exception("Vui lòng nhập đầy đủ email và mật khẩu", 400);
        }

        $stmt = $db->prepare("SELECT * FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password_hash'])) {
            throw new Exception("Email hoặc mật khẩu không đúng", 401);
        }

        $db->prepare("UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?")->execute([$user['id']]);

        $tokenPayload = [
            'id' => $user['id'],
            'email' => $user['email'],
            'role' => $user['role'],
            'iat' => time(),
            'exp' => time() + (86400 * 7)
        ];
        $token = JWT::encode($tokenPayload);

        unset($user['password_hash']);
        echo json_encode(["success" => true, "token" => $token, "user" => $user]);

    } elseif ($action === 'register') {
        $email = filter_var(trim($data['email'] ?? ''), FILTER_SANITIZE_EMAIL);
        $password = $data['password'] ?? '';
        $displayName = htmlspecialchars(trim($data['display_name'] ?? ''), ENT_QUOTES, 'UTF-8');

        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 6 || !$displayName) {
            throw new Exception("Thông tin không hợp lệ. Mật khẩu ít nhất 6 ký tự.", 400);
        }

        $stmt = $db->prepare("SELECT id FROM users WHERE email = ?");
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            throw new Exception("Email này đã được sử dụng", 400);
        }

        $hash = password_hash($password, PASSWORD_BCRYPT);
        $stmt = $db->prepare("INSERT INTO users (email, password_hash, display_name, role) VALUES (?, ?, ?, 'user')");
        $stmt->execute([$email, $hash, $displayName]);
        $userId = $db->lastInsertId();

        $tokenPayload = [
            'id' => $userId,
            'email' => $email,
            'role' => 'user',
            'iat' => time(),
            'exp' => time() + (86400 * 7)
        ];
        $token = JWT::encode($tokenPayload);

        $stmt = $db->prepare("SELECT id, email, display_name, role, balance, created_at FROM users WHERE id = ?");
        $stmt->execute([$userId]);
        $user = $stmt->fetch();

        echo json_encode(["success" => true, "token" => $token, "user" => $user]);

    } elseif ($action === 'verify-token') {
        $payload = JWT::authenticate();

        $stmt = $db->prepare("SELECT id, email, display_name, role, balance, created_at, last_login FROM users WHERE id = ?");
        $stmt->execute([$payload['id']]);
        $user = $stmt->fetch();

        if (!$user) {
            throw new Exception("Tài khoản không tồn tại", 404);
        }

        echo json_encode(["success" => true, "user" => $user]);

    } else {
        throw new Exception("Unknown action", 404);
    }
} catch (Exception $e) {
    $code = $e->getCode() ?: 500;
    http_response_code($code);
    echo json_encode(["success" => false, "msg" => $e->getMessage()]);
}
