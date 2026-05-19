<?php
class Config {
    private static $env = [];

    public static function load($path = __DIR__ . '/.env') {
        if (!file_exists($path)) {
            self::$env = [
                'APP_URL' => 'http://localhost',
                'DB_HOST' => '127.0.0.1',
                'DB_NAME' => 'locket_db',
                'DB_USER' => 'root',
                'DB_PASS' => '',
                'JWT_SECRET' => 'default_secret_key',
                'DVSTEAM_MB_TOKEN' => '',
            ];
            return;
        }

        $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        foreach ($lines as $line) {
            if (strpos(trim($line), '#') === 0) continue;
            list($name, $value) = explode('=', $line, 2);
            $name = trim($name);
            $value = trim($value);
            self::$env[$name] = $value;
            if (function_exists('putenv')) {
                putenv(sprintf('%s=%s', $name, $value));
            }
            $_ENV[$name] = $value;
        }
    }

    public static function get($key, $default = null) {
        if (empty(self::$env)) {
            self::load();
        }
        return isset(self::$env[$key]) ? self::$env[$key] : (isset($_ENV[$key]) ? $_ENV[$key] : $default);
    }
}

Config::load();
