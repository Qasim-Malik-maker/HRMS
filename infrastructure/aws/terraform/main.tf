terraform {
  required_version = ">= 1.0"
  
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  backend "s3" {
    bucket = "hrms-terraform-state"
    key    = "hrms/terraform.tfstate"
    region = "us-east-1"
  }
}

provider "aws" {
  region = var.aws_region
}

# VPC
module "vpc" {
  source = "./modules/vpc"
  
  vpc_cidr             = var.vpc_cidr
  availability_zones  = var.availability_zones
  environment          = var.environment
  project_name         = var.project_name
}

# EKS Cluster
module "eks" {
  source = "./modules/eks"
  
  cluster_name    = var.project_name
  vpc_id          = module.vpc.vpc_id
  subnet_ids      = module.vpc.private_subnet_ids
  node_groups     = var.node_groups
  environment     = var.environment
  depends_on      = [module.vpc]
}

# RDS PostgreSQL
module "rds" {
  source = "./modules/rds"
  
  db_instance_class    = var.db_instance_class
  db_allocated_storage = var.db_allocated_storage
  db_name              = var.db_name
  db_username          = var.db_username
  db_password          = var.db_password
  vpc_id               = module.vpc.vpc_id
  vpc_cidr             = module.vpc.vpc_cidr
  subnet_ids           = module.vpc.private_subnet_ids
  environment          = var.environment
  project_name         = var.project_name
  depends_on           = [module.vpc]
}

# ElastiCache Redis
module "redis" {
  source = "./modules/redis"
  
  node_type           = var.redis_node_type
  num_cache_nodes     = var.redis_num_cache_nodes
  redis_password      = var.redis_password
  vpc_id              = module.vpc.vpc_id
  vpc_cidr            = module.vpc.vpc_cidr
  subnet_ids          = module.vpc.private_subnet_ids
  environment         = var.environment
  project_name        = var.project_name
  depends_on          = [module.vpc]
}

# S3 Buckets
module "s3" {
  source = "./modules/s3"
  
  environment  = var.environment
  project_name = var.project_name
}

# IAM Roles
module "iam" {
  source = "./modules/iam"
  
  project_name = var.project_name
  environment  = var.environment
}

