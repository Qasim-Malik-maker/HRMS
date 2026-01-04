# Production Deployment Guide

## Overview

This guide covers deploying the HRMS system to AWS using Docker, Kubernetes (EKS), and CI/CD pipelines.

## Architecture

- **Container Orchestration**: Kubernetes (EKS)
- **Container Registry**: Amazon ECR
- **Database**: Amazon RDS (PostgreSQL 15)
- **Cache**: Amazon ElastiCache (Redis)
- **Storage**: Amazon S3
- **Load Balancer**: AWS Application Load Balancer
- **Monitoring**: Prometheus + Grafana
- **CI/CD**: GitHub Actions

## Prerequisites

1. AWS Account with appropriate permissions
2. kubectl configured for EKS cluster
3. Terraform installed (for infrastructure)
4. Docker installed
5. GitHub repository with Actions enabled

## Infrastructure Setup

### 1. Terraform Setup

```bash
cd infrastructure/aws/terraform
terraform init
terraform plan
terraform apply
```

This will create:
- VPC with public/private subnets
- EKS cluster
- RDS PostgreSQL instance
- ElastiCache Redis cluster
- S3 buckets
- IAM roles and policies

### 2. Configure Kubernetes

```bash
# Configure kubectl
aws eks update-kubeconfig --name hrms-cluster --region us-east-1

# Create namespace
kubectl apply -f infrastructure/kubernetes/namespace.yaml

# Create secrets (update secret.yaml.template first)
kubectl create secret generic hrms-secrets \
  --from-file=infrastructure/kubernetes/secret.yaml \
  -n hrms
```

### 3. Deploy Applications

```bash
# Apply all Kubernetes manifests
kubectl apply -f infrastructure/kubernetes/
```

## CI/CD Pipeline

### GitHub Actions Setup

1. Add the following secrets to GitHub:
   - `AWS_ACCESS_KEY_ID`
   - `AWS_SECRET_ACCESS_KEY`
   - `KUBECONFIG` (base64 encoded)

2. The pipeline will:
   - Build Docker images
   - Push to ECR
   - Deploy to Kubernetes
   - Run health checks

### Manual Deployment

```bash
# Build and push images
docker build -t hrms/backend:latest -f apps/backend/Dockerfile .
docker build -t hrms/web:latest -f apps/web/Dockerfile .

# Tag and push to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com
docker tag hrms/backend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/hrms-backend:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/hrms-backend:latest
```

## Monitoring

### Prometheus

Access Prometheus at: `http://prometheus.hrms.example.com:9090`

### Grafana

Access Grafana at: `http://grafana.hrms.example.com:3001`

Default credentials:
- Username: `admin`
- Password: Set in `GRAFANA_PASSWORD` secret

## Backups

### Database Backups

Automated daily backups run via CronJob:
- Local backups stored in PVC
- Uploaded to S3 bucket: `hrms-backups`
- Retention: 30 days

### Manual Backup

```bash
# Execute backup job manually
kubectl create job --from=cronjob/postgres-backup manual-backup-$(date +%s) -n hrms
```

### Restore from Backup

```bash
# Download backup from S3
aws s3 cp s3://hrms-backups/postgres/hrms_backup_YYYYMMDD_HHMMSS.sql.gz ./

# Restore to database
gunzip < hrms_backup_YYYYMMDD_HHMMSS.sql.gz | psql -h <db-host> -U postgres -d hrms
```

## Scaling

### Horizontal Pod Autoscaling

HPA is configured for:
- Backend: 3-10 replicas (CPU: 70%, Memory: 80%)
- Web: 2-5 replicas (CPU: 70%, Memory: 80%)

### Manual Scaling

```bash
# Scale backend
kubectl scale deployment/hrms-backend --replicas=5 -n hrms

# Scale web
kubectl scale deployment/hrms-web --replicas=3 -n hrms
```

## Health Checks

### Application Health

```bash
# Check backend health
curl https://api.hrms.example.com/health

# Check pod status
kubectl get pods -n hrms

# Check service status
kubectl get svc -n hrms
```

## Troubleshooting

### View Logs

```bash
# Backend logs
kubectl logs -f deployment/hrms-backend -n hrms

# Web logs
kubectl logs -f deployment/hrms-web -n hrms

# Database logs
kubectl logs -f statefulset/hrms-postgres -n hrms
```

### Debug Pods

```bash
# Describe pod
kubectl describe pod <pod-name> -n hrms

# Execute command in pod
kubectl exec -it <pod-name> -n hrms -- /bin/sh
```

### Common Issues

1. **Pods not starting**: Check resource limits and secrets
2. **Database connection issues**: Verify RDS security groups
3. **Image pull errors**: Check ECR permissions
4. **Ingress not working**: Verify ingress controller and DNS

## Security

### Secrets Management

- Use Kubernetes Secrets for sensitive data
- Rotate secrets regularly
- Use AWS Secrets Manager for production

### Network Security

- All pods run in private subnets
- RDS and Redis in isolated subnets
- Security groups restrict access

### SSL/TLS

- Certificates managed by cert-manager
- Let's Encrypt for automatic renewal
- Force HTTPS redirect

## Cost Optimization

1. Use Spot Instances for non-critical workloads
2. Right-size RDS instances
3. Enable RDS automated backups
4. Use S3 lifecycle policies
5. Monitor CloudWatch costs

## Disaster Recovery

1. **Database**: Automated daily backups to S3
2. **Application**: Container images in ECR
3. **Configuration**: Infrastructure as Code (Terraform)
4. **Recovery Time Objective (RTO)**: 4 hours
5. **Recovery Point Objective (RPO)**: 24 hours

## Support

For issues or questions:
1. Check logs and monitoring dashboards
2. Review Kubernetes events: `kubectl get events -n hrms`
3. Check CloudWatch metrics
4. Review GitHub Actions workflow runs

