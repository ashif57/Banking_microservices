# NexBank — Cloud DevOps Deployment Project

Welcome to the **NexBank** project! This repository showcases a comprehensive, production-ready Cloud DevOps deployment of a modern microservices-based banking application. 

This project demonstrates the end-to-end deployment of a multi-tier architecture on AWS, utilizing best practices in scalability, security, CI/CD, and monitoring.

---

## 🏗️ Application Overview & Components

NexBank is a full-stack banking simulation consisting of three main tiers:

1. **Frontend**: A responsive Single Page Application (SPA) built with **React 18 and Vite**, served via **Nginx**.
2. **Account Service (Backend 1)**: Built with **Node.js, Express, and Sequelize**. Handles user authentication (JWT), profile management, and account creation.
3. **Transaction Service (Backend 2)**: Built with **Python, FastAPI, and SQLAlchemy (async)**. Handles high-throughput transaction processing and history.
4. **Database & Cache**: 
   - **PostgreSQL 16**: Relational database for accounts and transactions.
   - **Redis 7.2**: In-memory data structure store for caching JWTs, session data, and rate-limiting.

![Application Dashboard](./screenshots/app1.png)
*Snippet of the application interface*

---

## 🚀 AWS Cloud Architecture & Deployment Flow

The infrastructure is provisioned and deployed on AWS with high availability and scalability in mind.

![Architecture Diagram](./screenshots/arch.png)

### The Traffic Flow (End-to-End)
Our deployment method follows this scalable pipeline:
**Route53 ➔ CloudFront (CDN) ➔ Application Load Balancer (ALB) ➔ Auto Scaling Group (ASG) ➔ RDS (PostgreSQL)**

1. **DNS Resolution (Amazon Route53)**: 
   Custom domain management routing incoming user traffic with high reliability and low latency.
   
   ![Route53 Setup](./screenshots/route53.png)

2. **Content Delivery Network (Amazon CloudFront + S3)**: 
   Static frontend assets (React app) are stored in **Amazon S3** and globally distributed via **CloudFront**. This ensures fast load times worldwide and reduces the load on backend servers.
   
   ![CloudFront CDN](./screenshots/cdn.png)
   *(Other CDN configurations: [CDN Settings](./screenshots/cdn2.png), [Distributions](./screenshots/cdn3.png))*

3. **Application Load Balancer (ALB)**: 
   API requests are securely routed from the CDN to the ALB, which distributes traffic evenly across multiple backend instances across different Availability Zones.
   
   ![ALB Configuration](./screenshots/applicationelb.png)

4. **Compute & Auto Scaling (EC2 + ASG)**: 
   The Node.js and Python microservices run on **EC2 instances** managed by an **Auto Scaling Group**. The ASG dynamically spins up new instances during traffic spikes and terminates them during low traffic.
   
   ![EC2 Instances](./screenshots/ec2.png)
   ![ELB Target Groups](./screenshots/elb1.png)

5. **Managed Database (Amazon RDS PostgreSQL)**: 
   A highly available, Multi-AZ RDS instance handles the application's persistent data. It is securely placed in private subnets.
   
   ![RDS Dashboard](./screenshots/rdsdashboard.png)
   ![RDS Details](./screenshots/rds.png)

6. **Networking (VPC)**: 
   The entire infrastructure is isolated within a custom **Virtual Private Cloud (VPC)**, utilizing Public Subnets for the ALB/NAT Gateways and Private Subnets for the application servers and RDS.
   
   ![VPC Setup](./screenshots/vpc.png)

---

## ⚙️ CI/CD Pipeline (GitHub Actions)

Continuous Integration and Continuous Deployment are fully automated using **GitHub Actions**. 

- **Build & Test**: Every push triggers a workflow that lints the code, builds the Docker images, and runs unit tests.
- **Deploy Frontend**: The React build artifacts are automatically synced to the S3 bucket and the CloudFront cache is invalidated.
- **Deploy Backend**: New application versions are seamlessly deployed to the Auto Scaling Groups without downtime (using rolling updates).

---

## 📊 Monitoring & Logging (Amazon CloudWatch)

Comprehensive monitoring is set up using **Amazon CloudWatch** to track system health, performance, and application errors end-to-end.

- **Infrastructure Metrics**: CPU utilization, network I/O, and ALB request counts are tracked.
- **Application Logs**: Both Node.js and Python application logs are streamed to CloudWatch Log Groups for centralized debugging.
- **Database Monitoring**: RDS performance metrics (e.g., IOPS, connections) are continuously monitored.
- **Alerts**: CloudWatch Alarms are configured to trigger ASG scaling policies and alert the team via SNS during high CPU load or 5xx errors.

![CloudWatch Logs](./screenshots/logsapplications.png)
*CloudWatch application logs*

![RDS Logs](./screenshots/logrds.png)
*RDS database logs*

---

## 📸 More Project Snapshots

<details>
<summary>Click to view more screenshots from the deployment</summary>

**Application Screens:**
- [App View 2](./screenshots/app2.png)
- [App View 3](./screenshots/app3.png)
- [App View 4](./screenshots/app4.png)

**AWS Infrastructure Details:**
- [Systems Manager (SSM)](./screenshots/ssm.png)
- [Load Balancer Targets](./screenshots/elb2.png)
- [Load Balancer Traffic](./screenshots/elb3.png)
- [Elastic Beanstalk Logs](./screenshots/beanstalklog.png)
- [CDN Details](./screenshots/cdn4.png)
- [RDS Metrics](./screenshots/rdsdashboard2.png)
</details>

---
*This repository demonstrates my capability to design, deploy, and manage complex, scalable cloud architectures on AWS using modern DevOps practices.*
