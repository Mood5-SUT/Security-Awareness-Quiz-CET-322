# Stage 4 — Hybrid Deployment Guide (VM + Containers + Kubernetes)

Reuses Stages 1–3 with **no new application code**:
- **Virtual Machine (Stage 1):** Hosts the persistent MySQL data store (`cybershield` database).
- **Containers (Stage 2):** Uses the `cybershield-app:v1` Docker image.
- **Kubernetes (Stage 3):** Runs the stateless web application as a 2–4 replica Deployment on Minikube and connects to the VM's MySQL over the network using the VM IP address.

---

## Architecture Diagram

```text
+--------------------+      HTTP :30081      +-----------------------------------------+
|   Host Browser     | --------------------> |  Minikube Kubernetes Cluster (Stage 3)  |
+--------------------+                       |  +-----------------------------------+  |
                                             |  | Service: cybershield-hybrid-svc   |  |
                                             |  +-----------------------------------+  |
                                             |           |                 |           |
                                             |     +-----v-----+     +-----v-----+     |
                                             |     | Pod 1     | ... | Pod 2..4  |     |
                                             |     | Docker:   |     | Docker:   |     |
                                             |     | cybershield-app:v1 (Stage 2)|     |
                                             |     +-----+-----+     +-----+-----+     |
                                             +-----------|-----------------|-----------+
                                                         |   TCP :3306     |
                                                         v  (VM IP)        v
                                             +-----------------------------------------+
                                             |  Ubuntu VM on VirtualBox (Stage 1)      |
                                             |  MySQL 8 Data Store (persistent disk)   |
                                             +-----------------------------------------+
```

### Why each component is placed where it is
- **Web App in Containers + Kubernetes:** The Node.js quiz portal is stateless (sessions are stored in MySQL), lightweight, and benefits from fast container startup, horizontal scaling (`2 -> 4` replicas), and Kubernetes self-healing when a Pod fails.
- **Database on the Virtual Machine:** Persistent state is isolated on a dedicated VM with stable storage and predictable I/O, matching real-world cloud designs where databases run on dedicated VMs or managed DB instances while application tiers scale in Kubernetes.

---

## Step 1 — Prepare MySQL on the Stage 1 Ubuntu VM

1. **Ensure the VM is reachable from Minikube:**
   - In VirtualBox → VM **Settings → Network → Adapter 2**: enable **Host-Only Adapter** (or **Bridged Adapter**).
   - Inside the VM, check the IP address (e.g., `192.168.56.101`):
     ```bash
     ip addr
     ```
2. **Allow MySQL to listen on the VM network interface:**
   ```bash
   sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf
   ```
   Change:
   ```ini
   bind-address = 0.0.0.0
   ```
   Restart MySQL and confirm it listens on `0.0.0.0:3306`:
   ```bash
   sudo systemctl restart mysql
   ss -tulpn | grep 3306
   ```
3. **Allow the `cybershield` DB user to connect from the Kubernetes subnet:**
   ```bash
   sudo mysql -e "
   CREATE USER IF NOT EXISTS 'cybershield'@'%' IDENTIFIED BY 'demo_app_pass';
   GRANT ALL PRIVILEGES ON cybershield.* TO 'cybershield'@'%';
   FLUSH PRIVILEGES;
   "
   ```
4. **If UFW firewall is enabled on the VM**, allow port 3306:
   ```bash
   sudo ufw allow 3306/tcp
   ```

---

## Step 2 — Update the VM IP & Verify Connectivity from Minikube

1. Edit `hybrid/app-configmap-hybrid.yaml` and set `DB_HOST` to your VM's IP from `ip addr` (e.g., `"192.168.56.101"`).
2. Test network reachability from inside Minikube before deploying:
   ```bash
   minikube ssh -- nc -zv 192.168.56.101 3306
   ```
   *(If `nc` succeeds, Minikube Pods can reach the VM's MySQL port.)*

---

## Step 3 — Deploy the Hybrid Stack on Minikube

*(Optional: remove Stage 3 app if you want only the hybrid app running: `kubectl delete -f k8s/`)*

```bash
kubectl apply -f hybrid/app-secret-hybrid.yaml
kubectl apply -f hybrid/app-configmap-hybrid.yaml
kubectl apply -f hybrid/app-deployment-hybrid.yaml
kubectl apply -f hybrid/app-service-hybrid.yaml

kubectl get pods -w
kubectl get svc cybershield-hybrid-service
```
Open the hybrid service in your browser:
```bash
minikube service cybershield-hybrid-service
```

---

## Step 4 — Live Demo & Self-Healing Persistence Proof (Table 6 & Stage 4)

1. **Log in** (`student_042` / `user123` or a newly signed-up user), take the quiz, and submit a score.
2. **Scale from 2 to 4 replicas** during the demo:
   ```bash
   kubectl scale deployment cybershield-hybrid-app --replicas=4
   kubectl get pods
   ```
3. **Self-healing & Data Persistence Test** (TA picks a Pod to delete):
   ```bash
   kubectl delete pod <chosen-pod-name>
   kubectl get pods -w
   ```
4. Refresh the browser (or log in as `admin_demo` / `admin123` → **Admin** tab):
   - A replacement Pod is automatically scheduled by Kubernetes.
   - Your quiz score and user session are **still intact** because all persistent data lives on the Stage 1 VM MySQL database!
