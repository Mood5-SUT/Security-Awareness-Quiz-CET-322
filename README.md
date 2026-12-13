# CyberShield Academy — Security Awareness Quiz (CET 322)

**Institution:** Elsewedy University of Technology – Polytechnic of Egypt  
**Course:** CET 322 – Introduction to Cloud Computing (Academic Year 2026/2027)  
**Track:** Track D – Cybersecurity  
**Project Model:** One Service, Four Ways (Virtual Machines, Containers, Kubernetes, and Hybrid Deployment)

---

## 1. Project Overview

The **Security Awareness Quiz (CyberShield Academy)** is a lightweight two-component web application designed to help students and employees test their knowledge of common cybersecurity threats across three domains:
1. **Phishing & Social Engineering**
2. **Password Hygiene & MFA**
3. **Safe Browsing & Endpoint Security**

Users complete 3 interactive courses and a 9-question multiple-choice quiz and immediately receive their score with explanations, while the system logs results to a persistent MySQL data store to track overall awareness.

### Two Components
- **Component 1 — Web Application (`app/`):** Node.js + Express portal serving the frontend (`index.html`, `login.html`, `signup.html`, `app.html`, `assets/`), interactive courses, 9-question quiz, role-based dashboards (`user` and `admin`), and CSV/JSON audit export.
- **Component 2 — Persistent Data Store (`app/sql/schema.sql`):** MySQL 8.0 database storing synthetic accounts (`users`), module progress (`course_progress`), quiz telemetry (`results`), and shared HTTP sessions (`sessions`) across Kubernetes replicas.

> **Academic Integrity & Data Compliance:** All quiz records use synthetic usernames (`student_042`, `admin_demo`, etc.) and test data only. No real personal, student, or employee records are collected or stored, and all deployments run exclusively on team-owned machines or university laboratory hardware.

---

## 2. Team Members & Role Assignments (5-Member Team)

Per **Section 6 (Table 4)** of the CET 322 Course Project guidelines, the five core roles are assigned to each member, while shared responsibilities (Stage 4 integration, performance measurements, and final documentation/demonstration) are distributed equally across the team:

| Student Name | Student ID | Primary Role (Table 4) | Core & Shared Responsibilities |
| :--- | :--- | :--- | :--- |
| **Mahmoud Hany** | `240101818` | **Team Lead** | Project planning, weekly meetings, GitHub repository management, TA communication, and coordinating **Stage 4 (Hybrid)** integration & final comparison measurements. |
| **Mohamed Ahmed** | `240102199` | **Application Developer** | Developing the Security Awareness Quiz web interface/API and data store schema (synthetic data), plus contributing to **Final Demonstration** & **Technical Report** (Problem & Architecture). |
| **Mark Michael** | `2040103456` | **VM Engineer** | **Stage 1 (Virtual Machine):** Setting up Ubuntu VM, configuring Nginx, hosting the database VM for **Stage 4 (Hybrid)**, and documenting repeatable VM installation steps. |
| **Amr Nabil** | `240101716` | **Container Engineer** | **Stage 2 (Containers):** Writing the `Dockerfile`, building container images, configuring Docker networking and persistent volumes, and recording Stage 2 metrics. |
| **Abdelrahman Mohamed** | `240102427` | **Kubernetes Engineer** | **Stage 3 (Kubernetes):** Configuring `minikube`, writing Deployment (2 replicas) and Service YAML manifests, demonstrating self-healing & scaling (2 to 4 replicas), and recording Stage 3 metrics. |

---

## 3. Repository Structure

```text
Full/
├── proposal/                      # Deliverable D1: One-page project proposal
│   └── PROJECT_PROPOSAL.md
├── app/                           # Quiz web application source code & SQL schema
│   ├── index.html                 # Welcome / landing page
│   ├── login.html                 # Sign-in page
│   ├── signup.html                # Sign-up page (creates standard 'user' accounts)
│   ├── app.html                   # Main portal (Dashboard, Courses, Quiz, Admin)
│   ├── .dockerignore
│   ├── assets/
│   │   ├── style.css              # Shared theme & layout styles
│   │   ├── auth.js                # Frontend authentication client
│   │   └── app.js                 # Courses, 9-question quiz, dashboard, admin export
│   ├── server/
│   │   ├── package.json           # Dependencies (express, mysql2, bcryptjs, express-session)
│   │   ├── server.js              # Express entry point + /api/health & /api/ready probes
│   │   ├── db.js                  # MySQL connection pool
│   │   ├── sessionStore.js        # MySQL-backed session store (shared across K8s replicas)
│   │   ├── initDb.js              # Startup DB wait, schema check, and baseline seed
│   │   ├── seed.js                # Standalone seed script (`npm run seed`)
│   │   ├── .env.example           # Environment template (copy to .env locally; never commit)
│   │   └── routes/
│   │       ├── auth.js            # /api/auth/* (signup, login, me, logout)
│   │       ├── courses.js         # /api/courses/* (mine, toggle)
│   │       └── results.js         # /api/results/* (submit, list for admin, stats)
│   └── sql/
│       └── schema.sql             # MySQL schema + baseline synthetic quiz records
├── vm/                            # Stage 1: Ubuntu VM, Nginx & systemd configs
│   ├── nginx-cybershield.conf
│   ├── cybershield.service
│   └── STAGE1_VM_GUIDE.md
├── docker/                        # Stage 2: Dockerfile, Compose & container guide
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── STAGE2_DOCKER_GUIDE.md
├── k8s/                           # Stage 3: Kubernetes Deployment, Service, PVC, ConfigMap, Secret
│   ├── mysql-pvc.yaml
│   ├── mysql-secret.yaml
│   ├── mysql-deployment.yaml
│   ├── mysql-service.yaml
│   ├── app-configmap.yaml
│   ├── app-deployment.yaml
│   ├── app-service.yaml
│   └── STAGE3_K8S_GUIDE.md
├── hybrid/                        # Stage 4: Hybrid K8s App (Stage 2 image) -> VM MySQL (Stage 1)
│   ├── app-configmap-hybrid.yaml
│   ├── app-secret-hybrid.yaml
│   ├── app-deployment-hybrid.yaml
│   ├── app-service-hybrid.yaml
│   └── STAGE4_HYBRID_GUIDE.md
├── report/                        # Deliverable D4: Report guide, Table 7 & submission checklist
│   └── SUBMISSION_GUIDE_AND_TASKS.md
├── .gitignore
└── README.md
```

---

## 4. Default Synthetic Test Accounts

Auto-created on first server startup (or via `cd app/server && npm run seed`):
- **Standard User:** `student_042` / `user123`
- **Admin User:** `admin_demo` / `admin123`

New standard accounts can also be created via `/signup.html`.

---

## 5. Deployment Steps (Four Models)

> All commands follow `All Commands.md`. Detailed troubleshooting & measurement commands are inside each stage's guide.

### Stage 1 — Virtual Machine (VirtualBox + Ubuntu + Nginx + MySQL)
*Full guide: [`vm/STAGE1_VM_GUIDE.md`](vm/STAGE1_VM_GUIDE.md)*

1. **Create Ubuntu Server VM in VirtualBox** and add NAT Port Forwarding:
   - `Name: WebServer | Protocol: TCP | Host IP: 127.0.0.1 | Host Port: 8080 | Guest Port: 80`
   - *(For Stage 4 Hybrid later, also enable Adapter 2 as Host-Only or Bridged Adapter.)*
2. **Install dependencies inside the VM:**
   ```bash
   sudo apt update
   sudo apt install -y nginx mysql-server curl git
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt install -y nodejs
   ```
3. **Create the MySQL database & user:**
   ```bash
   sudo systemctl enable --now mysql
   sudo mysql -e "
   CREATE DATABASE IF NOT EXISTS cybershield CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER IF NOT EXISTS 'cybershield'@'127.0.0.1' IDENTIFIED BY 'demo_app_pass';
   GRANT ALL PRIVILEGES ON cybershield.* TO 'cybershield'@'127.0.0.1';
   FLUSH PRIVILEGES;
   "
   ```
4. **Deploy the app & configure `.env`:**
   ```bash
   sudo mkdir -p /var/www/cybershield
   sudo cp -r app/* /var/www/cybershield/
   cd /var/www/cybershield/server && sudo npm install --omit=dev
   sudo mysql cybershield < /var/www/cybershield/sql/schema.sql
   sudo cp /var/www/cybershield/server/.env.example /var/www/cybershield/server/.env
   # Edit .env to set DB_PASSWORD=demo_app_pass and a strong SESSION_SECRET
   sudo nano /var/www/cybershield/server/.env
   node /var/www/cybershield/server/seed.js
   sudo chown -R www-data:www-data /var/www/cybershield
   ```
5. **Enable systemd service & Nginx reverse proxy:**
   ```bash
   sudo cp vm/cybershield.service /etc/systemd/system/cybershield.service
   sudo systemctl daemon-reload && sudo systemctl enable --now cybershield
   sudo cp vm/nginx-cybershield.conf /etc/nginx/sites-available/cybershield
   sudo rm -f /etc/nginx/sites-enabled/default
   sudo ln -sf /etc/nginx/sites-available/cybershield /etc/nginx/sites-enabled/cybershield
   sudo nginx -t && sudo systemctl restart nginx
   ```
6. **Verify:** Run `curl -I http://localhost` and `ss -tulpn` inside the VM, then open `http://127.0.0.1:8080` in your host browser.

---

### Stage 2 — Containers (Docker)
*Full guide: [`docker/STAGE2_DOCKER_GUIDE.md`](docker/STAGE2_DOCKER_GUIDE.md)*

From the repository root (`Full/`):

1. **Build image, create network & persistent volume:**
   ```bash
   docker build -f docker/Dockerfile -t cybershield-app:v1 ./app
   docker network create cybershield-net
   docker volume create cybershield_data
   ```
2. **Run MySQL container & App container on the same network:**
   ```bash
   docker run -d --name cybershield-db --network cybershield-net \
     -e MYSQL_ROOT_PASSWORD=demo_root_pass -e MYSQL_DATABASE=cybershield \
     -e MYSQL_USER=cybershield -e MYSQL_PASSWORD=demo_app_pass \
     -v cybershield_data:/var/lib/mysql mysql:8.0

   docker run -d --name cybershield-app --network cybershield-net -p 8080:3000 \
     -e DB_HOST=cybershield-db -e DB_USER=cybershield -e DB_PASSWORD=demo_app_pass \
     -e DB_NAME=cybershield -e SESSION_SECRET=demo_session_secret_change_in_prod \
     -e COOKIE_SECURE=false cybershield-app:v1
   ```
   *(Shortcut using Compose: `docker compose -f docker/docker-compose.yml up -d --build`)*
3. **Verify persistence:** Open `http://localhost:8080`, submit a quiz score, run `docker stop cybershield-app cybershield-db && docker rm -f cybershield-app cybershield-db`, re-run both containers with `-v cybershield_data:/var/lib/mysql`, and confirm the score remains in Admin logs.

---

### Stage 3 — Kubernetes (`minikube` + `kubectl`)
*Full guide: [`k8s/STAGE3_K8S_GUIDE.md`](k8s/STAGE3_K8S_GUIDE.md)*

1. **Start cluster & load the Stage 2 image:**
   ```bash
   minikube start
   minikube image load cybershield-app:v1
   ```
2. **Apply Kubernetes YAML manifests:**
   ```bash
   kubectl apply -f k8s/
   kubectl get pods -w
   kubectl get svc cybershield-service
   ```
3. **Access the Service:**
   ```bash
   minikube service cybershield-service
   ```
4. **Demonstrate self-healing & scaling:**
   ```bash
   # Self-healing (ReplicaSet recreates the deleted Pod automatically)
   kubectl delete pod <cybershield-app-pod-name>
   kubectl get pods -w

   # Scaling from 2 to 4 replicas with one command
   kubectl scale deployment cybershield-app --replicas=4
   kubectl get pods
   ```

---

### Stage 4 — Hybrid (VM Database + Container Image + Kubernetes Replicas)
*Full guide: [`hybrid/STAGE4_HYBRID_GUIDE.md`](hybrid/STAGE4_HYBRID_GUIDE.md)*

```text
Host Browser -> NodePort :30081 -> Minikube Service -> 2..4 App Pods (Stage 2 Image)
                                                            |  TCP :3306 (VM IP)
                                                            v
                                                Stage 1 Ubuntu VM (MySQL Data Store)
```

1. **On the Stage 1 VM:** Check the Host-Only/Bridged IP (`ip addr`), set `bind-address = 0.0.0.0` in `/etc/mysql/mysql.conf.d/mysqld.cnf`, restart MySQL, and grant remote access:
   ```bash
   sudo systemctl restart mysql
   sudo mysql -e "
   CREATE USER IF NOT EXISTS 'cybershield'@'%' IDENTIFIED BY 'demo_app_pass';
   GRANT ALL PRIVILEGES ON cybershield.* TO 'cybershield'@'%';
   FLUSH PRIVILEGES;
   "
   ```
2. **Update `DB_HOST`** in [`hybrid/app-configmap-hybrid.yaml`](hybrid/app-configmap-hybrid.yaml) to your VM's IP address and verify reachability from Minikube:
   ```bash
   minikube ssh -- nc -zv <VM_IP> 3306
   ```
3. **Deploy the Hybrid application on Minikube & test Pod deletion:**
   ```bash
   kubectl apply -f hybrid/
   kubectl get pods -w
   minikube service cybershield-hybrid-service
   ```
   Submit a quiz score, scale `kubectl scale deployment cybershield-hybrid-app --replicas=4`, delete a Pod (`kubectl delete pod <pod-name>`), and verify the score remains intact in the VM MySQL database.

---

## 6. Project Roadmap & Checkpoints

- **Week 9 (Proposal & Setup):** Team formation, Track D selection, shared GitHub repository creation, and **Deliverable D1 (One-Page Proposal)** approved by the TA.
- **Week 10 — Checkpoint 1 (Stages 1 & 2):** Run the quiz service on an Ubuntu VM via Nginx (Stage 1) and run the app + database as two networked containers with a persistent volume (Stage 2).
- **Week 11 — Checkpoint 2 (Stage 3):** Deploy the quiz container on `minikube` with 2 replicas behind a Service; verify self-healing and scaling to 4 replicas.
- **Week 12 — Checkpoint 3 (Stage 4 & Measurements):** Connect the Kubernetes quiz Deployment to the database running on the Stage 1 VM; collect startup time, disk, memory, failure behavior, and scaling effort metrics.
- **Weeks 13–14 — Final Deliverables:** Submit repository (D3), ≤8-page technical report (D4), ~3-minute backup video (D6), contribution statement (D7), and deliver the live demonstration (D5).

---

## 7. Health & API Endpoints

- `GET /api/health` — Liveness probe (`{ ok: true, dbReady, host }`)
- `GET /api/ready` — Readiness probe (executes `SELECT 1` on MySQL)
- `POST /api/auth/signup` | `POST /api/auth/login` | `POST /api/auth/logout` | `GET /api/auth/me`
- `GET /api/courses/mine` | `POST /api/courses/toggle`
- `POST /api/results` | `GET /api/results/stats` | `GET /api/results` (admin only)
