terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = "us-east-1"
  profile = "dev" # Update this to your actual AWS region
}

# 1. VPC
import {
  to = aws_vpc.sample_vpc
  id = "vpc-0ac3299a78e309f05" # Run `aws ec2 describe-vpcs` to find this
}

# 2. S3 Buckets
import {
  to = aws_s3_bucket.bank_front57
  id = "bank-front57"
}

import {
  to = aws_s3_bucket.bank_back57
  id = "bank-back57"
}

# 3. RDS Databases
import {
  to = aws_db_instance.sample_bank_1
  id = "sample-bank" 
}

# import {
#   to = aws_db_instance.sample_bank_2
#   id = "sample-bank-2"
# }

# 4. Elastic Beanstalk
import {
  to = aws_elastic_beanstalk_application.sample_bank_app
  id = "sample-bank-2"
}

import {
  to = aws_elastic_beanstalk_environment.sample_bank_env
  id = "e-m2ja3d8ypy" # Run `aws elasticbeanstalk describe-environments --application-name sample-bank-2` to find this
}

# 5. CloudFront
import {
  to = aws_cloudfront_distribution.cf_distribution
  id = "EK5Z7KU29PCIS"
}
