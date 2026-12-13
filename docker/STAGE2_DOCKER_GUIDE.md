# Stage 2 — Containers (Docker) Guide

Uses `docker/Dockerfile`, a Docker bridge network, and a Docker persistent volume so the application container and MySQL data store container communicate and survive restarts.

> **Reference:** Follows Section 10 (Docker) of `All Commands.md`.

---

## Option A — Plain Docker CLI (matches Lab 3 & All Commands.md)

### 1. Build the Application Image
From the repository root (`Full/`):
```bash
docker build -f docker/Dockerfile -t cybershield-app:v1 ./app
docker images
```

### 2. Create a Docker Network & Persistent Volume
```bash
docker network create cybershield-net
docker volume create cybershield_data
```

### 3. Start the Data Store Container (MySQL 8.0)
```bash
docker run -d \
  --name cybershield-db \
  --network cybershield-net \
  -e MYSQL_ROOT_PASSWORD=demo_root_pass \
  -e MYSQL_DATABASE=cybershield \
  -e MYSQL_USER=cybershield \
  -e MYSQL_PASSWORD=demo_app_pass \
  -v cybershield_data:/var/lib/mysql \
  mysql:8.0
```
Wait ~15–20 seconds for MySQL first-time initialization, then check logs:
```bash
docker logs -f cybershield-db
```
(Press `Ctrl+C` once you see `ready for connections`.)

### 4. Start the Application Container
```bash
docker run -d \
  --name cybershield-app \
  --network cybershield-net \
  -p 8080:3000 \
  -e PORT=3000 \
  -e DB_HOST=cybershield-db \
  -e DB_PORT=3306 \
  -e DB_USER=cybershield \
  -e DB_PASSWORD=demo_app_pass \
  -e DB_NAME=cybershield \
  -e SESSION_SECRET=demo_session_secret_change_in_prod \
  -e COOKIE_SECURE=false \
  -e AUTO_INIT_DB=true \
  cybershield-app:v1
```

### 5. Verify Containers & Open in Browser
```bash
docker ps
docker logs -f cybershield-app
curl -i http://localhost:8080/api/health
```
Open `http://localhost:8080` in your browser:
- Sign up or sign in (`student_042` / `user123` or `admin_demo` / `admin123`).
- Complete the quiz and submit your score.

### 6. Prove Volume Persistence Across Container Restart
```bash
# Stop and remove both containers (volume cybershield_data stays intact)
docker stop cybershield-app cybershield-db
docker rm -f cybershield-app cybershield-db

# Re-create them using the same volume cybershield_data
docker run -d --name cybershield-db --network cybershield-net \
  -e MYSQL_ROOT_PASSWORD=demo_root_pass -e MYSQL_DATABASE=cybershield \
  -e MYSQL_USER=cybershield -e MYSQL_PASSWORD=demo_app_pass \
  -v cybershield_data:/var/lib/mysql mysql:8.0

docker run -d --name cybershield-app --network cybershield-net -p 8080:3000 \
  -e DB_HOST=cybershield-db -e DB_USER=cybershield -e DB_PASSWORD=demo_app_pass \
  -e DB_NAME=cybershield -e SESSION_SECRET=demo_session_secret_change_in_prod \
  -e COOKIE_SECURE=false cybershield-app:v1
```
Log in as `admin_demo` (`admin123`) → **Admin** tab: your previously submitted quiz score is still there.

### 7. Measurements to Record for Table 7
```bash
docker system df
docker images cybershield-app:v1
time curl -s -o /dev/null http://localhost:8080/api/ready
docker stats --no-stream
```

---

## Option B — Docker Compose (shortcut)
From the repository root (`Full/`):
```bash
docker compose -f docker/docker-compose.yml up -d --build
docker compose -f docker/docker-compose.yml ps
docker compose -f docker/docker-compose.yml logs -f
```
Stop (keeping volume):
```bash
docker compose -f docker/docker-compose.yml down
```
