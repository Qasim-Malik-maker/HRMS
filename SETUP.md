# Infrastructure Setup Guide

This guide will help you set up the HRMS production infrastructure on AWS.

## Prerequisites

1. **AWS Account** with appropriate permissions
2. **Terraform** installed (>= 1.0)
3. **AWS CLI** configured with credentials
4. **kubectl** installed (for Kubernetes)
5. **Docker** installed (for building images)

## Installation

### Install Terraform

**Windows (PowerShell):**
```powershell
# Using Chocolatey
choco install terraform

# Or download from https://www.terraform.io/downloads
```

**macOS:**
```bash
brew install terraform
```

**Linux:**
```bash
# Download and install
wget https://releases.hashicorp.com/terraform/1.6.0/terraform_1.6.0_linux_amd64.zip
unzip terraform_1.6.0_linux_amd64.zip
sudo mv terraform /usr/local/bin/
```

### Install AWS CLI

**Windows:**
```powershell
# Using Chocolatey
choco install awscli

# Or download MSI from https://aws.amazon.com/cli/
```

**macOS:**
```bash
brew install awscli
```

**Linux:**
```bash
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install
```

### Install kubectl

**Windows:**
```powershell
# Using Chocolatey
choco install kubernetes-cli
```

**macOS:**
```bash
brew install kubectl
```

**Linux:**
```bash
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl
```

### Install Docker

**Windows:**
- Download Docker Desktop from https://www.docker.com/products/docker-desktop

**macOS:**
```bash
brew install --cask docker
```

**Linux:**
```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install docker.io
```

## AWS Configuration

### 1. Configure AWS CLI

```bash
aws configure
```

Enter:
- AWS Access Key ID
- AWS Secret Access Key
- Default region (e.g., `us-east-1`)
- Default output format (e.g., `json`)

### 2. Create S3 Bucket for Terraform State

```bash
aws s3 mb s3://hrms-terraform-state --region us-east-1
aws s3api put-bucket-versioning \
  --bucket hrms-terraform-state \
  --versioning-configuration Status=Enabled
```

## Terraform Setup

### 1. Navigate to Terraform Directory

```bash
cd infrastructure/aws/terraform
```

### 2. Create terraform.tfvars

```bash
cp terraform.tfvars.example terraform.tfvars
```

Edit `terraform.tfvars` with your values:
- `db_password`: Strong password for RDS
- `redis_password`: Strong password for Redis
- Adjust instance types and sizes as needed

### 3. Initialize Terraform

```bash
terraform init
```

### 4. Review Plan

```bash
terraform plan
```

### 5. Apply Infrastructure

```bash
terraform apply
```

Type `yes` when prompted. This will create:
- VPC with subnets
- EKS cluster
- RDS PostgreSQL instance
- ElastiCache Redis cluster
- S3 buckets
- IAM roles

**Note:** This process takes 15-30 minutes.

### 6. Configure kubectl

```bash
aws eks update-kubeconfig --name hrms-cluster --region us-east-1
```

Verify:
```bash
kubectl get nodes
```

## Deploy Applications

### 1. Create Kubernetes Secrets

```bash
# Copy secret template
cp infrastructure/kubernetes/secret.yaml.template infrastructure/kubernetes/secret.yaml

# Edit with your values (use outputs from Terraform)
vim infrastructure/kubernetes/secret.yaml

# Create secret
kubectl create -f infrastructure/kubernetes/secret.yaml
```

### 2. Deploy Kubernetes Resources

```bash
# Apply all manifests
kubectl apply -f infrastructure/kubernetes/
```

### 3. Verify Deployment

```bash
# Check pods
kubectl get pods -n hrms

# Check services
kubectl get svc -n hrms

# Check ingress
kubectl get ingress -n hrms
```

## Build and Push Docker Images

### 1. Login to ECR

```bash
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com
```

### 2. Create ECR Repositories

```bash
aws ecr create-repository --repository-name hrms/backend --region us-east-1
aws ecr create-repository --repository-name hrms/web --region us-east-1
```

### 3. Build and Push Images

```bash
# Get account ID
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
REGION=us-east-1

# Build backend
docker build -t hrms/backend:latest -f apps/backend/Dockerfile .
docker tag hrms/backend:latest $ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/hrms/backend:latest
docker push $ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/hrms/backend:latest

# Build web
docker build -t hrms/web:latest -f apps/web/Dockerfile .
docker tag hrms/web:latest $ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/hrms/web:latest
docker push $ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/hrms/web:latest
```

### 4. Update Kubernetes Deployments

Update the image references in:
- `infrastructure/kubernetes/backend-deployment.yaml`
- `infrastructure/kubernetes/web-deployment.yaml`

Or use:
```bash
kubectl set image deployment/hrms-backend \
  backend=<account-id>.dkr.ecr.us-east-1.amazonaws.com/hrms/backend:latest \
  -n hrms

kubectl set image deployment/hrms-web \
  web=<account-id>.dkr.ecr.us-east-1.amazonaws.com/hrms/web:latest \
  -n hrms
```

## CI/CD Setup

### 1. GitHub Secrets

Add these secrets to your GitHub repository:
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `KUBECONFIG` (base64 encoded)

### 2. Update Workflow

Edit `.github/workflows/deploy.yml` with your:
- ECR repository names
- EKS cluster name
- Region

## Monitoring

### Access Prometheus

```bash
kubectl port-forward svc/prometheus 9090:9090 -n hrms
```

Visit: http://localhost:9090

### Access Grafana

```bash
kubectl port-forward svc/grafana 3001:3000 -n hrms
```

Visit: http://localhost:3001

Default credentials:
- Username: `admin`
- Password: From `GRAFANA_PASSWORD` secret

## Troubleshooting

### Terraform Issues

```bash
# Refresh state
terraform refresh

# Show current state
terraform show

# Destroy and recreate
terraform destroy
terraform apply
```

### Kubernetes Issues

```bash
# View logs
kubectl logs -f deployment/hrms-backend -n hrms

# Describe pod
kubectl describe pod <pod-name> -n hrms

# Get events
kubectl get events -n hrms --sort-by='.lastTimestamp'
```

### Common Problems

1. **Terraform state locked**: Wait or force unlock
2. **Pod not starting**: Check resource limits and secrets
3. **Image pull errors**: Verify ECR permissions
4. **Database connection**: Check security groups and subnet groups

## Next Steps

1. Set up DNS records for your domains
2. Configure SSL certificates (cert-manager)
3. Set up monitoring alerts
4. Configure backup schedules
5. Review security groups and IAM policies

## Cost Estimation

Approximate monthly costs (us-east-1):
- EKS Cluster: ~$73/month
- RDS (db.t3.medium): ~$100/month
- ElastiCache (cache.t3.medium): ~$50/month
- EBS Storage: ~$10/month
- Data Transfer: Variable
- **Total**: ~$250-300/month (without data transfer)

## Support

For issues:
1. Check logs: `kubectl logs -n hrms`
2. Review Terraform outputs: `terraform output`
3. Check AWS CloudWatch
4. Review GitHub Actions logs

