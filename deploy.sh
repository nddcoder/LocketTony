#!/bin/bash
set -e

DOMAIN="locketonion.shop"
APP_DIR="/opt/locketonion"
REPO="https://github.com/dinhbinhhrk/LocketOnionshop.git"
DB_NAME="locket_db"
DB_USER="locketonion"
DB_PASS="locketonion1207"

echo "=========================================="
echo "  LocketOnion Deploy - $DOMAIN"
echo "=========================================="

echo "[1/10] Installing system packages..."
apt update -y
apt install -y python3 python3-pip python3-venv nginx git curl mysql-server
apt install -y php-fpm php-curl php-json php-mbstring php-xml php-mysql
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

PHP_SOCK=$(find /run/php/ -name "*.sock" 2>/dev/null | head -1)
if [ -z "$PHP_SOCK" ]; then
    PHP_VER=$(php -r "echo PHP_MAJOR_VERSION.'.'.PHP_MINOR_VERSION;")
    PHP_SOCK="/run/php/php${PHP_VER}-fpm.sock"
fi
echo "PHP-FPM socket: $PHP_SOCK"

echo "[2/10] Setting up repository..."
if [ -d "$APP_DIR/.git" ]; then
    cd $APP_DIR && git fetch origin && git reset --hard origin/main
else
    git clone $REPO $APP_DIR
fi
cd $APP_DIR

echo "[3/10] Configuring MySQL..."
mysql -e "CREATE DATABASE IF NOT EXISTS $DB_NAME CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -e "CREATE USER IF NOT EXISTS '$DB_USER'@'localhost' IDENTIFIED BY '$DB_PASS';"
mysql -e "GRANT ALL PRIVILEGES ON $DB_NAME.* TO '$DB_USER'@'localhost'; FLUSH PRIVILEGES;"
mysql $DB_NAME < $APP_DIR/php-backend/database.sql 2>/dev/null || true

echo "[4/10] Creating .env files..."
if [ ! -f "$APP_DIR/php-backend/.env" ]; then
cat > $APP_DIR/php-backend/.env << 'EOF'
APP_URL=https://locketonion.shop
DB_HOST=127.0.0.1
DB_NAME=locket_db
DB_USER=locketonion
DB_PASS=locketonion1207
JWT_SECRET=locketonion_jwt_secret_2026
DVSTEAM_MB_TOKEN=60cc7a4e6a1aa65450b47aecc341f774
EOF
else
    echo "php-backend/.env already exists, skipping."
fi

if [ ! -f "$APP_DIR/UpLocket-API/.env" ]; then
cat > $APP_DIR/UpLocket-API/.env << 'EOF'
EMAIL=dungnguyen37coc@gmail.com
PASSWORD=12072005
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
EOF
else
    echo "UpLocket-API/.env already exists, skipping."
fi

echo "[5/10] Setting up admin account..."
PHP_VER=$(php -r "echo PHP_MAJOR_VERSION.'.'.PHP_MINOR_VERSION;")
cd $APP_DIR/php-backend && php setup_admin.php
cd $APP_DIR

echo "[6/10] Setting up Python backend..."
cd $APP_DIR/UpLocket-API
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
deactivate

echo "[7/10] Building React frontend..."
cd $APP_DIR
npm install
npm run build

echo "[8/10] Creating systemd services..."
cat > /etc/systemd/system/locketapi.service << EOF
[Unit]
Description=LocketOnion Python API
After=network.target

[Service]
User=root
Group=root
WorkingDirectory=$APP_DIR/UpLocket-API
Environment="PATH=$APP_DIR/UpLocket-API/venv/bin"
ExecStart=$APP_DIR/UpLocket-API/venv/bin/gunicorn \
    --workers 4 \
    --threads 8 \
    --bind 127.0.0.1:5000 \
    --timeout 120 \
    app:app
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

cat > /etc/systemd/system/bank-worker.service << EOF
[Unit]
Description=LocketOnion Bank Worker
After=network.target mysql.service

[Service]
User=root
Group=root
WorkingDirectory=$APP_DIR/php-backend
ExecStart=/usr/bin/php $APP_DIR/php-backend/bank_worker.php
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable locketapi bank-worker
systemctl restart locketapi bank-worker

echo "[9/10] Configuring Nginx..."
systemctl enable php${PHP_VER}-fpm
systemctl restart php${PHP_VER}-fpm

cat > /etc/nginx/sites-available/locketonion << NGINX
server {
    listen 80;
    server_name $DOMAIN www.$DOMAIN;

    root $APP_DIR/build;
    index index.html;

    location / {
        try_files \$uri \$uri/ /index.html;
    }

    location /php-backend/ {
        alias $APP_DIR/php-backend/;
        index api.php;

        location ~ \.php\$ {
            fastcgi_pass unix:$PHP_SOCK;
            fastcgi_param SCRIPT_FILENAME \$request_filename;
            include fastcgi_params;
        }
    }

    location /api/ {
        proxy_pass http://127.0.0.1:5000/api/;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 120s;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    location = /robots.txt {
        access_log off;
    }

    location = /sitemap.xml {
        access_log off;
    }
}
NGINX

ln -sf /etc/nginx/sites-available/locketonion /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

echo "[10/10] Verifying deployment..."
sleep 2
if curl -s http://localhost/ > /dev/null; then
    echo ""
    echo "=========================================="
    echo "  DEPLOY THANH CONG!"
    echo ""
    echo "  Domain:   https://$DOMAIN"
    echo "  PHP API:  https://$DOMAIN/php-backend/"
    echo "  Python:   https://$DOMAIN/api/"
    echo ""
    echo "  Admin:    admin@locketonion.shop"
    echo "  Password: Onionadmin113"
    echo ""
    echo "  SSL: Cloudflare (Flexible mode)"
    echo "=========================================="
else
    echo "Deploy co loi! Kiem tra:"
    echo "  journalctl -u locketapi -f"
    echo "  journalctl -u bank-worker -f"
    echo "  nginx -t"
fi
