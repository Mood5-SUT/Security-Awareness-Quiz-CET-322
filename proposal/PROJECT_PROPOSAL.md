# Project Proposal (Deliverable D1) — Security Awareness Quiz

**Institution:** Elsewedy University of Technology – Polytechnic of Egypt  
**Course:** CET 322 – Introduction to Cloud Computing (Academic Year 2026/2027)  
**Track:** Track D – Cybersecurity (`Security Awareness Quiz`)

---

## 1. Team Members & Roles
| Student Name | Student ID | Primary Role (Table 4) |
|---|---|---|
| **Mahmoud Hany** | `240101818` | Team Lead & Stage 4 Integration Coordinator |
| **Mohamed Ahmed** | `240102199` | Application Developer |
| **Mark Michael** | `2040103456` | VM Engineer (Stage 1 & Stage 4 DB VM) |
| **Amr Nabil** | `240101716` | Container Engineer (Stage 2) |
| **Abdelrahman Mohamed** | `240102427` | Kubernetes Engineer (Stage 3) |

---

## 2. Problem & Target Users
- **Problem:** Campus students and organizational staff frequently fall victim to phishing emails, weak or reused passwords, and unsafe browsing practices. Organizations need a lightweight portal to train users, assess awareness, and retain quiz telemetry across deployments.
- **Target Users:** Campus students and employees (taking courses and quizzes) and security administrators (reviewing and exporting aggregate/audit logs). All records use **synthetic usernames only** (no PII).

---

## 3. Two-Component Service Design
1. **Component 1 — Quiz Web Application (`app/`):** A Node.js + Express portal serving 3 interactive cybersecurity modules (Phishing, Password Hygiene & MFA, Safe Browsing) and a 9-question multiple-choice quiz with instant scoring and explanations.
2. **Component 2 — Persistent Data Store (`MySQL 8`):** Stores synthetic user accounts, course progress, quiz results (username, timestamp, score, domain percentages, pass/review status), and shared sessions.

---

## 4. Architecture Sketch (One Service, Four Ways)
```text
Stage 1 (VM):         Host Browser -> NAT :8080 -> Ubuntu VM (Nginx :80 -> Node :3000 -> MySQL :3306)
Stage 2 (Containers): Host Browser -> :8080 -> App Container (:3000) --[Docker Net]--> MySQL Container (+ Volume)
Stage 3 (Kubernetes): Host Browser -> NodePort :30080 -> K8s Service -> 2..4 App Pods -> MySQL Pod (+ PVC)
Stage 4 (Hybrid):     Host Browser -> NodePort :30081 -> K8s Service -> 2..4 App Pods (Stage 2 Image)
                                                                            | (VM IP :3306)
                                                                            v
                                                                 Stage 1 Ubuntu VM (MySQL Data Store)
```
