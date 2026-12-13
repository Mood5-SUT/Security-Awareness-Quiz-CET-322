# CET 322 Project Roadmap & Submission Guide — Security Awareness Quiz

## 1. Project Tasks in Points (Weeks 9–14)

### Phase A — Week 9: Team Setup & Proposal (Deliverable D1)
- [ ] Form a team of **5–8 students** and assign roles from Table 4 (`Team lead`, `Application developer`, `VM engineer`, `Container engineer`, `Kubernetes engineer`, plus `Integration & measurement lead`, `Documentation lead` for 6–7+ members).
- [ ] Register **Track D: Cybersecurity — Security Awareness Quiz**.
- [ ] Create a shared GitHub repository and push this `Full/` codebase.
- [ ] Submit the **1-page Project Proposal (D1)**: team members, roles, track, problem & users, the 2 components (Quiz Web App + MySQL Results Store), and a simple architecture sketch. Get TA approval by end of Week 9.

### Phase B — Week 10: Stage 1 (VM) & Stage 2 (Containers) + Checkpoint 1
*(Run Stage 1 and Stage 2 in parallel across team members)*
- [ ] **Stage 1 (VM):** Create Ubuntu Server VM in VirtualBox, configure NAT port forwarding (`127.0.0.1:8080 -> guest:80`), install Node.js, MySQL, and Nginx, deploy app + `vm/nginx-cybershield.conf` + `vm/cybershield.service`.
- [ ] **Stage 1 Proof:** Verify app opens in host browser at `http://127.0.0.1:8080`, take screenshots of `systemctl status nginx`, `ss -tulpn`, and browser page.
- [ ] **Stage 2 (Containers):** Build image with `docker build -f docker/Dockerfile -t cybershield-app:v1 ./app`, create `cybershield-net` network and `cybershield_data` volume, run MySQL + App containers.
- [ ] **Stage 2 Proof:** Submit a quiz score, run `docker stop` & `docker rm -f` on containers, recreate them using the same volume, and verify the score persists.
- [ ] **Checkpoint 1 (End of Week 10):** Live 5-minute demo to TA showing Stage 1 VM + Stage 2 Containers working.

### Phase C — Week 11: Stage 3 (Kubernetes) + Checkpoint 2
- [ ] Start `minikube start`, load `cybershield-app:v1` into Minikube (`minikube image load cybershield-app:v1`).
- [ ] Apply all YAML manifests in `k8s/` (`kubectl apply -f k8s/`).
- [ ] Verify **2 replicas** are `Running` behind `cybershield-service` (`kubectl get pods`, `kubectl get svc`).
- [ ] Demonstrate **self-healing**: run `kubectl delete pod <name>` and watch ReplicaSet recreate it.
- [ ] Demonstrate **scaling**: run `kubectl scale deployment cybershield-app --replicas=4` in one command.
- [ ] Confirm Minikube can reach the Stage 1 VM IP for next week's Stage 4 (`minikube ssh -- nc -zv <VM_IP> 3306`).
- [ ] **Checkpoint 2 (End of Week 11):** Live 5-minute demo to TA showing 2 replicas + Pod replacement.

### Phase D — Week 12: Stage 4 (Hybrid) + Measurements + Checkpoint 3
- [ ] Enable Host-Only/Bridged network on the Stage 1 VM, bind MySQL to `0.0.0.0`, grant `'cybershield'@'%'`, and set the VM IP in `hybrid/app-configmap-hybrid.yaml`.
- [ ] Deploy `hybrid/*.yaml` on Minikube (2 replicas using `cybershield-app:v1`, connecting to VM MySQL).
- [ ] Prove data survives Pod deletion: submit a quiz score, delete an app Pod, and verify the score remains in Admin results.
- [ ] Collect all **Table 7 measurements** across all 4 stages:
  1. Time to start the service
  2. Disk space used
  3. Memory used when idle
  4. Behaviour when the application is stopped
  5. Effort to run four copies of the application
- [ ] **Checkpoint 3 (End of Week 12):** Live 5-minute demo to TA showing Hybrid deployment reading/writing to the VM database.

### Phase E — Weeks 13 & 14: Final Deliverables & Presentation
- [ ] Complete **Technical Report (D4, max 8 pages)**.
- [ ] Record **Backup Video (D6, ~3 minutes)**.
- [ ] Finalize **Git Repository (D3)** (check `.gitignore` — no real passwords/keys!).
- [ ] Prepare **Contribution Statement & Peer Evaluation (D7)**.
- [ ] Deliver **Final Demonstration (D5, 10 min presentation + 5 min Q&A)**.

---

## 2. How the Submission Should Be (Deliverables D1–D7)

| No. | Deliverable | Exact Format & Requirements | Due |
|---|---|---|---|
| **D1** | **Project Proposal** | **1 page max.** Must include: team names & roles, Track D (Cybersecurity), problem & target users, Component 1 (Quiz Web App) & Component 2 (MySQL Data Store), and 1 simple architecture sketch. | End of Week 9 |
| **D2** | **Lab Checkpoints** | **3 live 5-min checks** with the TA in lab sessions (Week 10: VM+Containers; Week 11: K8s 2 replicas+self-healing; Week 12: Hybrid). | Weeks 10, 11, 12 |
| **D3** | **Git Repository** | Shared GitHub repo containing `app/` source code, `app/sql/schema.sql`, `vm/` installation steps & Nginx config, `docker/Dockerfile`, `k8s/` + `hybrid/` YAML files, and `README.md`. **Zero real passwords/keys committed.** | Week 13 |
| **D4** | **Technical Report** | **At most 8 pages** (PDF). Must follow the exact 6-section structure below. | Week 13 |
| **D5** | **Final Demonstration** | **10 min presentation + 5 min Q&A** in person. Every member must speak/answer at least one question. | Weeks 13 & 14 |
| **D6** | **Backup Video** | **~3-minute screen recording** showing the Security Awareness Quiz working under all 4 models (VM, Containers, Kubernetes, Hybrid). | Before final demo |
| **D7** | **Contribution Statement** | Table of individual member contributions + confidential peer evaluation from each team member. | Week 13 |

---

## 3. Technical Report Structure (D4 — Max 8 Pages, Section 7.2)

Follow these exact 6 sections:
1. **Problem and Users (~0.5 page):** Campus students & staff cybersecurity awareness gaps; synthetic data only; two components.
2. **System Architecture (with diagram):** Show how Component 1 (Web App) and Component 2 (MySQL) interact across all 4 models, highlighting the Stage 4 Hybrid diagram.
3. **Stages 1 to 4:** For each stage: what was built, main repeatable steps/commands, and **screenshot evidence** (host browser `127.0.0.1:8080`, `docker ps` + persistence, `kubectl get pods` + scaling/self-healing, Hybrid Pod -> VM MySQL).
4. **Comparison (Table 7 + Discussion):** Fill in your team's real measured numbers:

   | Measure | VM | Containers | Kubernetes | Hybrid |
   |---|---|---|---|---|
   | Time to start the service | | | | |
   | Disk space used | | | | |
   | Memory used when idle | | | | |
   | Behaviour when the application is stopped | | | | |
   | Effort to run four copies of the application | | | | |

5. **Problems Encountered & Resolutions:** Document real issues faced (e.g., MySQL `bind-address` in Hybrid, session sharing across K8s replicas via MySQL, HTTP cookie `secure` flag behind NodePort/NAT, Minikube image loading).
6. **Individual Contributions, References, and AI Tools Statement:** Cite official docs (`docs.docker.com`, `kubernetes.io/docs`), acknowledge open-source libraries (Express, MySQL, Tailwind, bcryptjs), and explicitly declare any AI assistant usage per Section 9.

---

## 4. Final Demonstration Script (D5 — 10 Min + 5 Min Q&A, Table 6)

- **1 min — Problem Statement:** Who uses CyberShield, what problem it solves, and the 2 components.
- **2 min — Architecture:** Show the 4-model & Hybrid diagram and explain why MySQL is on the VM while the stateless app runs in Kubernetes Pods.
- **4 min — Live System:** Show the Hybrid deployment live (sign in, submit a quiz, show record in Admin tab), then run `kubectl scale deployment cybershield-hybrid-app --replicas=4`.
- **1 min — Self-Healing Test:** TA picks a Pod at random; run `kubectl delete pod <pod>`, watch replacement Pod start, refresh browser to prove quiz data in VM MySQL is intact.
- **2 min — Results:** Present your completed Table 7 comparison and main team conclusion.

---

## 5. TA Checkpoint Sample Questions to Prepare (Table 10)

- **Week 9:** *What is the smallest version of this service that still works?* (A 9-question quiz web app + MySQL store logging username, timestamp, and score.)
- **Week 10:** *What is the role of the hypervisor? What is the difference between an image and a container?*
- **Week 11:** *What replaced the deleted Pod? What does the Service do?* (The ReplicaSet controller replaced the Pod; the Service provides a stable endpoint and load-balances across ready Pods.)
- **Week 12:** *Why is the database on a virtual machine? How does the application find it?* (Dedicated persistent storage & isolation on the VM; the Kubernetes Deployment passes the VM's IP via ConfigMap `DB_HOST`.)
