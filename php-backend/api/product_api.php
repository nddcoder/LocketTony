<?php
// php-backend/api/product_api.php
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
    if ($action === 'list') {
        $stmt = $db->query("SELECT * FROM products ORDER BY price ASC");
        $products = $stmt->fetchAll();
        
        // Decode features JSON
        foreach ($products as &$p) {
            $p['features'] = $p['features'] ? json_decode($p['features'], true) : [];
            $p['is_popular'] = (bool)$p['is_popular'];
        }
        
        echo json_encode(["success" => true, "data" => $products]);
    } elseif ($action === 'init-products') {
        // Clear old products
        $db->query("DELETE FROM products");
        
        // Insert Basic
        $featuresBasic = json_encode([
            ["text" => "Mở khóa Locket", "included" => true],
            ["text" => "Không quảng cáo", "included" => true],
            ["text" => "Upload ảnh từ thư viện", "included" => true],
            ["text" => "Quay video Lockets 3s", "included" => true],
            ["text" => "Xem những ai đã xem Lockets của bạn", "included" => true],
            ["text" => "Thay đổi icon Locket", "included" => true],
            ["text" => "Mở khóa giới hạn bạn bè", "included" => true],
            ["text" => "Huy hiệu Locket Premium", "included" => false]
        ], JSON_UNESCAPED_UNICODE);
        $db->query("INSERT INTO products (name, description, price, features, is_popular) VALUES ('Locket Onion Basic', 'Up Locket bằng Shadowrocket.', 35000, '$featuresBasic', 0)");
        
        // Insert Pro
        $featuresPro = json_encode([
            ["text" => "Mở khóa Locket", "included" => true],
            ["text" => "Không quảng cáo", "included" => true],
            ["text" => "Upload ảnh từ thư viện", "included" => true],
            ["text" => "Quay video Lockets 3s", "included" => true],
            ["text" => "Xem những ai đã xem Lockets của bạn", "included" => true],
            ["text" => "Thay đổi icon Locket", "included" => true],
            ["text" => "Mở khóa giới hạn bạn bè", "included" => true],
            ["text" => "Huy hiệu Locket Premium", "included" => false]
        ], JSON_UNESCAPED_UNICODE);
        $db->query("INSERT INTO products (name, description, price, features, is_popular) VALUES ('Locket Onion Pro', 'Up Locket bằng Username.', 50000, '$featuresPro', 1)");
        
        // Insert Premium
        $featuresPremium = json_encode([
            ["text" => "Mở khóa Locket", "included" => true],
            ["text" => "Không quảng cáo", "included" => true],
            ["text" => "Upload ảnh từ thư viện", "included" => true],
            ["text" => "Quay video Lockets 10s", "included" => true],
            ["text" => "Xem những ai đã xem Lockets của bạn", "included" => true],
            ["text" => "Thay đổi icon Locket", "included" => true],
            ["text" => "Mở khóa giới hạn bạn bè", "included" => true],
            ["text" => "Huy hiệu Locket Premium", "included" => true]
        ], JSON_UNESCAPED_UNICODE);
        $db->query("INSERT INTO products (name, description, price, features, is_popular) VALUES ('Locket Onion Premium', 'Comming soon...', 75000, '$featuresPremium', 1)");
        
        // Make user admin
        $db->query("UPDATE users SET role='admin' WHERE email='dungnguyen120737@gmail.com'");
        
        // Init default settings
        $db->query("INSERT IGNORE INTO settings (`key`, `value`) VALUES ('ctv_discount_percent', '30')");
        
        echo json_encode(["success" => true, "msg" => "Đã tạo 3 gói thành công và set quyền Admin cho dungnguyen120737!"]);
    } else {
        // Admin actions below
        $payload = JWT::authenticate();
        // Check role from DB (not JWT) so role changes take effect immediately
        $stmtRole = $db->prepare("SELECT role FROM users WHERE id = ?");
        $stmtRole->execute([$payload['id']]);
        $currentUser = $stmtRole->fetch();
        if (!$currentUser || $currentUser['role'] !== 'admin') {
            throw new Exception("Forbidden: Admin only", 403);
        }

        if ($action === 'add') {
            $name = $data['name'];
            $desc = $data['description'];
            $price = $data['price'];
            $features = json_encode($data['features'] ?? []);
            $is_popular = isset($data['is_popular']) && $data['is_popular'] ? 1 : 0;

            $stmt = $db->prepare("INSERT INTO products (name, description, price, features, is_popular) VALUES (?, ?, ?, ?, ?)");
            $stmt->execute([$name, $desc, $price, $features, $is_popular]);
            
            echo json_encode(["success" => true, "id" => $db->lastInsertId()]);
        } elseif ($action === 'update') {
            $id = $data['id'];
            $name = $data['name'];
            $desc = $data['description'];
            $price = $data['price'];
            $features = json_encode($data['features'] ?? []);
            $is_popular = isset($data['is_popular']) && $data['is_popular'] ? 1 : 0;

            $stmt = $db->prepare("UPDATE products SET name=?, description=?, price=?, features=?, is_popular=? WHERE id=?");
            $stmt->execute([$name, $desc, $price, $features, $is_popular, $id]);
            
            echo json_encode(["success" => true]);
        } elseif ($action === 'delete') {
            $id = $data['id'];
            $stmt = $db->prepare("DELETE FROM products WHERE id=?");
            $stmt->execute([$id]);
            echo json_encode(["success" => true]);
        } else {
            throw new Exception("Unknown action", 404);
        }
    }
} catch (Exception $e) {
    $code = $e->getCode() ?: 500;
    http_response_code($code);
    echo json_encode(["success" => false, "msg" => $e->getMessage()]);
}
