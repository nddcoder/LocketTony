<?php
require_once __DIR__ . '/Core/Database.php';

$adminEmail    = 'admin@locketonion.shop';
$adminPassword = 'Onionadmin113';
$adminName     = 'Admin Locket Onion';

try {
    $db = Database::getInstance();

    $stmt = $db->prepare("SELECT id, role FROM users WHERE email = ?");
    $stmt->execute([$adminEmail]);
    $existing = $stmt->fetch();

    $hash = password_hash($adminPassword, PASSWORD_BCRYPT);

    if ($existing) {
        $stmt = $db->prepare("UPDATE users SET password_hash = ?, role = 'admin', display_name = ? WHERE email = ?");
        $stmt->execute([$hash, $adminName, $adminEmail]);
        echo "Admin account updated!\n";
    } else {
        $stmt = $db->prepare("INSERT INTO users (email, password_hash, display_name, role, balance) VALUES (?, ?, ?, 'admin', 0)");
        $stmt->execute([$adminEmail, $hash, $adminName]);
        echo "Admin account created!\n";
    }

    echo "Email:    {$adminEmail}\n";
    echo "Password: {$adminPassword}\n";

} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
    exit(1);
}
