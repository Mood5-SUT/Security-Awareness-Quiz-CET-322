# Security Awareness Quiz — CET 322 Cloud Computing Course Project

**Institution:** Elsewedy University of Technology – Polytechnic of Egypt  
**Course:** CET 322 – Introduction to Cloud Computing (Academic Year 2026/2027)  
**Track:** Track D – Cybersecurity  
**Project Model:** One Service, Four Ways (Virtual Machines, Containers, Kubernetes, and Hybrid Deployment)

---

## 1. Project Overview
The **Security Awareness Quiz** is a lightweight web application designed to help students and employees test their knowledge of common cybersecurity threats, including phishing emails, password hygiene, and safe browsing practices. Users complete a short multiple-choice quiz and immediately receive their score, while the system logs results to a backend data store to track overall awareness.

> **Academic Integrity & Data Compliance:** All quiz records use synthetic usernames and test data only. No real personal, student, or employee records are collected or stored, and all deployments run exclusively on team-owned machines or university laboratory hardware.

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
security-awareness-quiz/
├── proposal/               # Deliverable D1: One-page project proposal
├── app/                    # Quiz web application source code & synthetic seed data
├── vm/                     # Stage 1: Repeatable Ubuntu & Nginx installation guide/scripts
├── docker/                 # Stage 2: Dockerfile & container network/volume instructions
├── k8s/                    # Stage 3 & 4: Kubernetes Deployment & Service YAML manifests
├── report/                 # Deliverable D4: Technical report, comparison table & diagrams
└── README.md               # Repository overview and setup instructions
```

---

## 4. Project Roadmap & Checkpoints
- **Week 9 (Current):** Team formation, Track D selection, shared GitHub repository creation, and **Deliverable D1 (One-Page Proposal)** approved by the TA.
- **Week 10 — Checkpoint 1 (Stages 1 & 2):** Run the quiz service on an Ubuntu VM via Nginx (Stage 1) and run the app + database as two networked containers with a persistent volume (Stage 2).
- **Week 11 — Checkpoint 2 (Stage 3):** Deploy the quiz container on `minikube` with 2 replicas behind a Service; verify self-healing and scaling to 4 replicas.
- **Week 12 — Checkpoint 3 (Stage 4 & Measurements):** Connect the Kubernetes quiz Deployment to the database running on the Stage 1 VM; collect startup time, disk, memory, failure behavior, and scaling effort metrics.
- **Weeks 13–14 — Final Deliverables:** Submit repository (D3), ≤8-page technical report (D4), ~3-minute backup video (D6), contribution statement (D7), and deliver the live demonstration (D5).
