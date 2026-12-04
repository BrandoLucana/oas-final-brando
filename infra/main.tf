terraform {
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.0" }
  }
}

provider "aws" {
  region = "us-east-1"
}

# 1. Red (VPC)
module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "~> 5.0"

  name = "oas-vpc"
  cidr = "10.0.0.0/16"
  azs             = ["us-east-1a", "us-east-1b"]
  private_subnets = ["10.0.1.0/24", "10.0.2.0/24"]
  public_subnets  = ["10.0.101.0/24", "10.0.102.0/24"]

  enable_nat_gateway = true
  single_nat_gateway = true
  enable_dns_hostnames = true
  
  public_subnet_tags = { "kubernetes.io/role/elb" = "1" }
  private_subnet_tags = { "kubernetes.io/role/internal-elb" = "1" }
}

# 2. Clúster EKS (Usando recursos directos y LabRole)
resource "aws_eks_cluster" "main" {
  name     = "oas-cluster"
  role_arn = "arn:aws:iam::767397955472:role/LabRole"
  version  = "1.30"

  vpc_config {
    subnet_ids = module.vpc.private_subnets
  }

  depends_on = [module.vpc]
}

resource "aws_eks_node_group" "main" {
  cluster_name    = aws_eks_cluster.main.name
  node_group_name = "oas-nodes"
  node_role_arn   = "arn:aws:iam::767397955472:role/LabRole"
  subnet_ids      = module.vpc.private_subnets
  instance_types  = ["t3.small"]

  scaling_config {
    desired_size = 2
    max_size     = 3
    min_size     = 2
  }

  depends_on = [aws_eks_cluster.main]
}

# 3. Base de Datos RDS (PostgreSQL)
resource "aws_db_instance" "postgres" {
  allocated_storage    = 20
  db_name              = "postgres"
  engine               = "postgres"
  engine_version       = "15.4"
  instance_class       = "db.t4g.micro"
  username             = "postgres"
  password             = "admin123"
  parameter_group_name = "default.postgres15"
  skip_final_snapshot  = true
  vpc_security_group_ids = [aws_security_group.rds.id]
  db_subnet_group_name = aws_db_subnet_group.default.name
  publicly_accessible  = false
}

resource "aws_db_subnet_group" "default" {
  name       = "oas-rds-subnet-group"
  subnet_ids = module.vpc.private_subnets
}

resource "aws_security_group" "rds" {
  name   = "oas-rds-sg"
  vpc_id = module.vpc.vpc_id

  ingress {
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = ["10.0.0.0/16"]
  }
}

# 4. Repositorios ECR
resource "aws_ecr_repository" "usuarios" { name = "oas-usuarios" }
resource "aws_ecr_repository" "tickets" { name = "oas-tickets" }
resource "aws_ecr_repository" "respuestas" { name = "oas-respuestas" }