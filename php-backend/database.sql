SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

CREATE TABLE IF NOT EXISTS `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `email` varchar(191) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `display_name` varchar(100) NOT NULL,
  `role` varchar(20) NOT NULL DEFAULT 'user',
  `balance` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `last_login` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `products` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text,
  `price` int(11) NOT NULL,
  `features` text,
  `is_popular` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `orders` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `order_code` varchar(50) NOT NULL,
  `user_id` int(11) NOT NULL,
  `product_name` varchar(100) NOT NULL,
  `amount` int(11) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'PENDING',
  `locket_username` varchar(100) DEFAULT NULL,
  `upgrade_status` varchar(50) DEFAULT NULL,
  `customer_email` varchar(191) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `paid_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_code` (`order_code`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `fk_order_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `deposits` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `amount` int(11) NOT NULL,
  `deposit_code` varchar(50) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'PENDING',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `confirmed_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `deposit_code` (`deposit_code`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `fk_deposit_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `password_reset_otps` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `email` varchar(191) NOT NULL,
  `otp_code` varchar(10) NOT NULL,
  `used` tinyint(1) NOT NULL DEFAULT 0,
  `expires_at` datetime NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `queue` (
  `client_id` varchar(36) NOT NULL,
  `username` varchar(100) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'waiting',
  `result` text,
  `error_msg` text,
  `added_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `started_at` datetime DEFAULT NULL,
  `completed_at` datetime DEFAULT NULL,
  PRIMARY KEY (`client_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `settings` (
  `key` varchar(50) NOT NULL,
  `value` text NOT NULL,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `locket_upgrades` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `order_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `locket_username` varchar(100) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'PROCESSING',
  `api_response` text,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `upgraded_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  CONSTRAINT `fk_upgrade_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

TRUNCATE TABLE `products`;

INSERT INTO `products` (`name`, `description`, `price`, `features`, `is_popular`) VALUES
('Locket Gold Android', 'Nâng cấp bằng Username Locket.', 99000, '[{"text":"Mở khóa Locket","included":true},{"text":"Không quảng cáo","included":true},{"text":"Upload ảnh từ thư viện","included":true},{"text":"Quay video Lockets 3s","included":true},{"text":"Xem những ai đã xem Lockets của bạn","included":true},{"text":"Thay đổi icon Locket","included":true},{"text":"Mở khóa giới hạn bạn bè","included":true},{"text":"Viền màu Widget tùy chỉnh","included":true},{"text":"Huy hiệu Locket Premium","included":false}]', 0),
('Locket Gold Onion Pro', 'Up Locket bằng Username.', 88000, '[{"text":"Mở khóa Locket","included":true},{"text":"Không quảng cáo","included":true},{"text":"Upload ảnh từ thư viện","included":true},{"text":"Quay video Lockets 3s","included":true},{"text":"Xem những ai đã xem Lockets của bạn","included":true},{"text":"Thay đổi icon Locket","included":true},{"text":"Chế độ đăng riêng tư","included":false},{"text":"Viền màu Widget tùy chỉnh","included":true},{"text":"Mở khóa giới hạn bạn bè","included":true},{"text":"Huy hiệu Locket Premium","included":false}]', 1),
('Locket Gold Onion Premium', 'Đặc quyền quay video 15s và đăng Locket riêng tư + Huy Hiệu Gold', 123000, '[{"text":"Mở khóa Locket","included":true},{"text":"Không quảng cáo","included":true},{"text":"Upload ảnh từ thư viện","included":true},{"text":"Quay video Lockets 15s","included":true},{"text":"Xem những ai đã xem Lockets của bạn","included":true},{"text":"Thay đổi icon Locket","included":true},{"text":"Chế độ đăng riêng tư","included":true},{"text":"Mở khóa giới hạn bạn bè","included":true},{"text":"Huy hiệu Locket Premium","included":true},{"text":"Viền màu Widget tùy chỉnh","included":true}]', 1)
ON DUPLICATE KEY UPDATE name = VALUES(name);

COMMIT;
