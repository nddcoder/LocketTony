<?php
require_once __DIR__ . '/../Config.php';

class Database {
    private static $instance = null;
    private $pdo;

    private function __construct() {
        $host = Config::get('DB_HOST', '127.0.0.1');
        $db   = Config::get('DB_NAME', 'locket_db');
        $user = Config::get('DB_USER', 'root');
        $pass = Config::get('DB_PASS', '');
        $charset = 'utf8mb4';

        $dsn = "mysql:host=$host;dbname=$db;charset=$charset";
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];

        try {
            $this->pdo = new PDO($dsn, $user, $pass, $options);
            
            // Tự động khởi tạo tài khoản admin mặc định nếu chưa tồn tại
            $adminEmail = 'admin@locketonion.shop';
            $stmt = $this->pdo->prepare("SELECT id FROM users WHERE email = ?");
            $stmt->execute([$adminEmail]);
            if (!$stmt->fetch()) {
                $hash = password_hash('Onionadmin113', PASSWORD_BCRYPT);
                $insert = $this->pdo->prepare("INSERT INTO users (email, password_hash, display_name, role, balance) VALUES (?, ?, 'Admin Locket Onion', 'admin', 0)");
                $insert->execute([$adminEmail, $hash]);
            } else {
                // Đảm bảo account luôn là admin
                $update = $this->pdo->prepare("UPDATE users SET role = 'admin' WHERE email = ? AND role != 'admin'");
                $update->execute([$adminEmail]);
            }

        } catch (\PDOException $e) {
            throw new \PDOException($e->getMessage(), (int)$e->getCode());
        }
    }

    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance->pdo;
    }
}
