# __generated__ by Terraform
# Please review these resources and move them into your main configuration files.

# __generated__ by Terraform
resource "aws_db_instance" "sample_bank_1" {
  allocated_storage                     = 20
  allow_major_version_upgrade           = null
  apply_immediately                     = null
  auto_minor_version_upgrade            = true
  availability_zone                     = "us-east-1b"
  backup_retention_period               = 7
  backup_target                         = "region"
  backup_window                         = "05:55-06:25"
  ca_cert_identifier                    = "rds-ca-rsa2048-g1"
  copy_tags_to_snapshot                 = true
  custom_iam_instance_profile           = null
  customer_owned_ip_enabled             = false
  database_insights_mode                = "standard"
  db_name                               = "banking_accounts"
  db_subnet_group_name                  = "default-vpc-0ac3299a78e309f05"
  dedicated_log_volume                  = false
  delete_automated_backups              = true
  deletion_protection                   = false
  domain                                = null
  domain_auth_secret_arn                = null
  domain_iam_role_name                  = null
  domain_ou                             = null
  enabled_cloudwatch_logs_exports       = ["postgresql"]
  engine                                = "postgres"
  engine_lifecycle_support              = "open-source-rds-extended-support-disabled"
  engine_version                        = "18.3"
  final_snapshot_identifier             = null
  iam_database_authentication_enabled   = false
  identifier                            = "sample-bank"
  instance_class                        = "db.t3.micro"
  iops                                  = 3000
  kms_key_id                            = "arn:aws:kms:us-east-1:377745719237:key/f417961e-fe00-4262-892f-20a3f5bcc7f5"
  license_model                         = "postgresql-license"
  maintenance_window                    = "sun:03:05-sun:03:35"
  manage_master_user_password           = null
  max_allocated_storage                 = 1000
  monitoring_interval                   = 0
  multi_az                              = true
  network_type                          = "IPV4"
  option_group_name                     = "default:postgres-18"
  parameter_group_name                  = "default.postgres18"
  password                              = null # sensitive
  password_wo                           = null # sensitive
  password_wo_version                   = null
  performance_insights_enabled          = true
  performance_insights_kms_key_id       = "arn:aws:kms:us-east-1:377745719237:key/f417961e-fe00-4262-892f-20a3f5bcc7f5"
  performance_insights_retention_period = 7
  port                                  = 5432
  publicly_accessible                   = true
  replicate_source_db                   = null
  skip_final_snapshot                   = true
  storage_encrypted                     = true
  storage_throughput                    = 125
  storage_type                          = "gp3"
  tags = {
    Name = "sample"
  }
  tags_all = {
    Name = "sample"
  }
  upgrade_storage_config = null
  username               = "banking_user"
  vpc_security_group_ids = ["sg-0e3dd227e5b44fe11"]
}

# __generated__ by Terraform from "sample-bank-2"
resource "aws_elastic_beanstalk_application" "sample_bank_app" {
  description = null
  name        = "sample-bank-2"
  tags        = {}
  tags_all    = {}
}

# __generated__ by Terraform from "EK5Z7KU29PCIS"
resource "aws_cloudfront_distribution" "cf_distribution" {
  aliases             = []
  comment             = null
  default_root_object = "index.html"
  enabled             = true
  http_version        = "http2"
  is_ipv6_enabled     = true
  price_class         = "PriceClass_All"
  retain_on_delete    = false
  staging             = false
  tags = {
    Name = "sample-bank"
  }
  tags_all = {
    Name = "sample-bank"
  }
  wait_for_deployment = true
  web_acl_id          = null
  custom_error_response {
    error_caching_min_ttl = 10
    error_code            = 403
    response_code         = 200
    response_page_path    = "/index.html"
  }
  custom_error_response {
    error_caching_min_ttl = 10
    error_code            = 404
    response_code         = 200
    response_page_path    = "/index.html"
  }
  default_cache_behavior {
    allowed_methods            = ["GET", "HEAD"]
    cache_policy_id            = "658327ea-f89d-4fab-a63d-7e88639e58f6"
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    default_ttl                = 0
    field_level_encryption_id  = null
    max_ttl                    = 0
    min_ttl                    = 0
    origin_request_policy_id   = null
    realtime_log_config_arn    = null
    response_headers_policy_id = null
    smooth_streaming           = false
    target_origin_id           = "bank-front57.s3.us-east-1.amazonaws.com-mrhl7a6e8xr"
    trusted_key_groups         = []
    trusted_signers            = []
    viewer_protocol_policy     = "redirect-to-https"
    grpc_config {
      enabled = false
    }
  }
  ordered_cache_behavior {
    allowed_methods            = ["DELETE", "GET", "HEAD", "OPTIONS", "PATCH", "POST", "PUT"]
    cache_policy_id            = "4135ea2d-6df8-44a3-9df3-4b5a84be39ad"
    cached_methods             = ["GET", "HEAD"]
    compress                   = true
    default_ttl                = 0
    field_level_encryption_id  = null
    max_ttl                    = 0
    min_ttl                    = 0
    origin_request_policy_id   = "216adef6-5c7f-47e4-b989-5492eafa07d3"
    path_pattern               = "/api/*"
    realtime_log_config_arn    = null
    response_headers_policy_id = null
    smooth_streaming           = false
    target_origin_id           = "sample-bank-2-env.eba-cdrnxpk6.us-east-1.elasticbeanstalk.com"
    trusted_key_groups         = []
    trusted_signers            = []
    viewer_protocol_policy     = "allow-all"
    grpc_config {
      enabled = false
    }
  }
  origin {
    connection_attempts      = 3
    connection_timeout       = 10
    domain_name              = "sample-bank-2-env.eba-cdrnxpk6.us-east-1.elasticbeanstalk.com"
    origin_access_control_id = null
    origin_id                = "sample-bank-2-env.eba-cdrnxpk6.us-east-1.elasticbeanstalk.com"
    origin_path              = null
    custom_origin_config {
      http_port                = 80
      https_port               = 443
      origin_keepalive_timeout = 5
      origin_protocol_policy   = "http-only"
      origin_read_timeout      = 30
      origin_ssl_protocols     = ["SSLv3", "TLSv1", "TLSv1.1", "TLSv1.2"]
    }
  }
  origin {
    connection_attempts      = 3
    connection_timeout       = 10
    domain_name              = "bank-front57.s3.us-east-1.amazonaws.com"
    origin_access_control_id = "EEVSBEWHTDMVA"
    origin_id                = "bank-front57.s3.us-east-1.amazonaws.com-mrhl7a6e8xr"
    origin_path              = null
  }
  restrictions {
    geo_restriction {
      locations        = []
      restriction_type = "none"
    }
  }
  viewer_certificate {
    acm_certificate_arn            = null
    cloudfront_default_certificate = true
    iam_certificate_id             = null
    minimum_protocol_version       = "TLSv1"
    ssl_support_method             = null
  }
}

# __generated__ by Terraform
resource "aws_vpc" "sample_vpc" {
  assign_generated_ipv6_cidr_block     = false
  cidr_block                           = "10.0.0.0/16"
  enable_dns_hostnames                 = true
  enable_dns_support                   = true
  enable_network_address_usage_metrics = false
  instance_tenancy                     = "default"
  ipv4_ipam_pool_id                    = null
  ipv4_netmask_length                  = null
  ipv6_ipam_pool_id                    = null
  tags = {
    Name = "sample-vpc"
  }
  tags_all = {
    Name = "sample-vpc"
  }
}

# __generated__ by Terraform
resource "aws_elastic_beanstalk_environment" "sample_bank_env" {
  application            = "sample-bank-2"
  description            = null
  name                   = "Sample-bank-2-env"
  poll_interval          = null
  solution_stack_name    = "64bit Amazon Linux 2023 v4.13.3 running Docker"
  tags                   = {}
  tags_all               = {}
  template_name          = null
  tier                   = "WebServer"
  version_label          = "banking-backend-b158162460749d328d438d775e43b24fe0673ea8"
  wait_for_ready_timeout = null
}

# __generated__ by Terraform from "bank-back57"
resource "aws_s3_bucket" "bank_back57" {
  bucket              = "bank-back57"
  force_destroy       = null
  object_lock_enabled = false
  tags = {
    Name = "Sample"
  }
  tags_all = {
    Name = "Sample"
  }
}

# __generated__ by Terraform from "bank-front57"
resource "aws_s3_bucket" "bank_front57" {
  bucket              = "bank-front57"
  force_destroy       = null
  object_lock_enabled = false
  tags = {
    Name = "Sample"
  }
  tags_all = {
    Name = "Sample"
  }
}
