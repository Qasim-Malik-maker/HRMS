# Kubernetes Deployment Manifests

This directory contains Kubernetes manifests for deploying the HRMS system.

## Structure

```
kubernetes/
├── namespace.yaml              # Namespace definition
├── configmap.yaml              # Configuration values
├── secret.yaml.template        # Secrets template (update before use)
├── backend-deployment.yaml     # Backend service deployment
├── web-deployment.yaml         # Web frontend deployment
├── postgres-deployment.yaml    # PostgreSQL StatefulSet
├── redis-deployment.yaml       # Redis StatefulSet
├── ingress.yaml                # Ingress configuration
├── hpa.yaml                    # Horizontal Pod Autoscaler
└── postgres-backup-cronjob.yaml # Database backup job
```

## Deployment Order

1. **Namespace**: `kubectl apply -f namespace.yaml`
2. **Secrets**: Update `secret.yaml.template` and create secret
3. **ConfigMap**: `kubectl apply -f configmap.yaml`
4. **Database**: `kubectl apply -f postgres-deployment.yaml`
5. **Cache**: `kubectl apply -f redis-deployment.yaml`
6. **Backend**: `kubectl apply -f backend-deployment.yaml`
7. **Frontend**: `kubectl apply -f web-deployment.yaml`
8. **Ingress**: `kubectl apply -f ingress.yaml`
9. **HPA**: `kubectl apply -f hpa.yaml`
10. **Backups**: `kubectl apply -f postgres-backup-cronjob.yaml`

## Quick Deploy

```bash
# Apply all manifests
kubectl apply -f infrastructure/kubernetes/
```

## Secrets Setup

Before deploying, create secrets:

```bash
# Copy template
cp secret.yaml.template secret.yaml

# Edit with your values
vim secret.yaml

# Create secret
kubectl create -f secret.yaml
```

## Verification

```bash
# Check all resources
kubectl get all -n hrms

# Check pods
kubectl get pods -n hrms

# Check services
kubectl get svc -n hrms

# Check ingress
kubectl get ingress -n hrms
```

## Updates

To update deployments:

```bash
# Update image
kubectl set image deployment/hrms-backend backend=hrms/backend:v1.1.0 -n hrms

# Rollout status
kubectl rollout status deployment/hrms-backend -n hrms

# Rollback if needed
kubectl rollout undo deployment/hrms-backend -n hrms
```

