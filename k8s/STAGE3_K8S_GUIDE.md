# Stage 3 — Kubernetes (minikube) Guide

> **Reference:** Follows Part C (Sections 18 & 19) of `All Commands.md`.

---

## 1. Start the Local Cluster
```bash
minikube start
minikube status
kubectl get nodes
```

## 2. Load the Stage 2 Docker Image into Minikube
Either load the image built in Stage 2:
```bash
minikube image load cybershield-app:v1
```
*(Or build directly inside Minikube's Docker daemon: `eval $(minikube docker-env)` then `docker build -f docker/Dockerfile -t cybershield-app:v1 ./app`)*

## 3. Deploy Database & Application (2 Replicas + Service)
From the repository root (`Full/`):
```bash
kubectl apply -f k8s/mysql-secret.yaml
kubectl apply -f k8s/mysql-pvc.yaml
kubectl apply -f k8s/mysql-deployment.yaml
kubectl apply -f k8s/mysql-service.yaml
kubectl apply -f k8s/app-configmap.yaml
kubectl apply -f k8s/app-deployment.yaml
kubectl apply -f k8s/app-service.yaml
```
Watch until all Pods are `Running` and `READY 1/1`:
```bash
kubectl get pods -w
kubectl get deployments
kubectl get svc
```

## 4. Access the Application
```bash
minikube service cybershield-service
```
Or open `http://$(minikube ip):30080` in your browser (or use `kubectl port-forward svc/cybershield-service 8080:3000` and open `http://localhost:8080`).

## 5. Demonstrate Self-Healing (Stage 3 Requirement)
1. List running Pods and note the 2 `cybershield-app-...` Pods:
   ```bash
   kubectl get pods
   ```
2. Delete one Pod:
   ```bash
   kubectl delete pod <cybershield-app-pod-name>
   ```
3. Immediately observe the ReplicaSet creating a replacement Pod so 2 replicas stay running:
   ```bash
   kubectl get pods -w
   kubectl get events --sort-by=.lastTimestamp
   ```
   **Explanation:** The `Deployment` owns a `ReplicaSet` whose control loop continuously compares `spec.replicas` (2) against the actual running Pods. When one Pod is deleted, the ReplicaSet controller immediately schedules a new Pod to restore the desired state of 2 replicas, and the `Service` routes traffic only to ready Pods.

## 6. Demonstrate Scaling with One Command (Stage 3 Requirement)
Scale from 2 to 4 replicas:
```bash
kubectl scale deployment cybershield-app --replicas=4
kubectl get pods
kubectl rollout status deployment/cybershield-app
```
Scale back down when finished:
```bash
kubectl scale deployment cybershield-app --replicas=2
```

## 7. Measurements to Record for Table 7
```bash
# Memory/CPU per Pod (enable metrics-server if needed: minikube addons enable metrics-server)
kubectl top pods

# Time to start / scale
time kubectl rollout status deployment/cybershield-app
```
