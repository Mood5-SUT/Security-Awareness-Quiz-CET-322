# Stage 1 — Virtual Machine (Ubuntu Server + Nginx + MySQL) Guide

> **Reference:** Follows Part A & Part B (Lab 1 & Lab 2) of `All Commands.md`.

---

## 1. Create the Ubuntu VM on VirtualBox
1. Open **Oracle VirtualBox** → create a new VM (`ubuntu-cybershield`, Ubuntu 22.04/24.04 Server, 2 vCPU, 2 GB RAM, 20 GB disk).
2. Under **Settings → Network → Adapter 1**: leave attached to **NAT**.
3. Add the VirtualBox NAT port forwarding rule (per Section 17 of `All Commands.md`):
   - **Name:** `WebServer`
   - **Protocol:** `TCP`
   - **Host IP:** `127.0.0.1`
   - **Host Port:** `8080`
   - **Guest IP:** *(blank)*
   - **Guest Port:** `80`
4. *(Tip for Stage 4 Hybrid)*: Add **Adapter 2** attached to **Host-Only Adapter** (or Bridged Adapter) so Kubernetes/Minikube can reach the VM's IP directly in Stage 4.

---

## 2. Inspect the VM & Verify Network (Section 12 & 13)
Log into the Ubuntu VM and run:
```bash
whoami
hostname
free -h
df -h /
ip addr
ping -c 3 8.8.8.8
ping -c 3 google.com
```

---

## 3. Install Packages (Nginx, MySQL, Node.js, Git)
```bash
sudo apt update
sudo apt install -y nginx mysql-server curl git
```
Install Node.js 20 LTS:
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node -v
npm -v
```

---

## 4. Configure MySQL Data Store (Component 2)
```bash
sudo systemctl enable --now mysql
sudo systemctl status mysql
```
Create the database and local application user:
```bash
sudo mysql -e "
CREATE DATABASE IF NOT EXISTS cybershield CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'cybershield'@'127.0.0.1' IDENTIFIED BY 'demo_app_pass';
GRANT ALL PRIVILEGES ON cybershield.* TO 'cybershield'@'127.0.0.1';
FLUSH PRIVILEGES;
"
```

---

## 5. Deploy Application Files & Schema
Clone (or copy) the `app/` folder contents from the repository to `/var/www/cybershield` (and keep `vm/` handy for configs):
```bash
sudo mkdir -p /var/www/cybershield
sudo cp -r /path/to/repo/app/* /var/www/cybershield/
cd /var/www/cybershield/server
sudo npm install --omit=dev
```
Import the schema and seed demo users:
```bash
sudo mysql cybershield < /var/www/cybershield/sql/schema.sql
```
Create `/var/www/cybershield/server/.env` (never commit `.env` to Git):
```bash
sudo cp /var/www/cybershield/server/.env.example /var/www/cybershield/server/.env
sudo nano /var/www/cybershield/server/.env
```
Set `DB_PASSWORD=demo_app_pass` (matching Step 4), `COOKIE_SECURE=false`, and a strong `SESSION_SECRET`, then run:
```bash
node /var/www/cybershield/server/seed.js
sudo chown -R www-data:www-data /var/www/cybershield
```

---

## 6. Start App Service & Configure Nginx (Section 14 & 15)
Install the systemd service and Nginx virtual host from `/path/to/repo/vm/`:
```bash
sudo cp /path/to/repo/vm/cybershield.service /etc/systemd/system/cybershield.service
sudo systemctl daemon-reload
sudo systemctl enable --now cybershield
sudo systemctl status cybershield

sudo cp /path/to/repo/vm/nginx-cybershield.conf /etc/nginx/sites-available/cybershield
sudo rm -f /etc/nginx/sites-enabled/default
sudo ln -sf /etc/nginx/sites-available/cybershield /etc/nginx/sites-enabled/cybershield
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl status nginx
```

---

## 7. Verify Inside VM & From Host Browser (Section 14 & 17)
Inside the VM:
```bash
curl -I http://localhost
curl -s http://localhost/api/health
ss -tulpn
sudo journalctl -u nginx -n 20
sudo journalctl -u cybershield -n 20
```
On your **host machine browser**, open:
- `http://127.0.0.1:8080`
Traffic path:
`Browser -> 127.0.0.1:8080 -> VirtualBox NAT -> VM TCP:80 (Nginx) -> Node :3000 -> MySQL :3306`

---

## 8. Measurements to Record for Table 7
```bash
# VM boot / service start-up time
systemd-analyze
time sudo systemctl restart cybershield

# Disk space used
df -h /
du -sh /var/www/cybershield

# Memory used when idle
free -h
```
