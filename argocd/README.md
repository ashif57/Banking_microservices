# ArgoCD + Helm Setup

## Prerequisites
- KEDA installed: `kubectl apply --server-side -f https://github.com/kedacore/keda/releases/download/v2.14.0/keda-2.14.0.yaml`
- ArgoCD installed: `kubectl create namespace argocd && kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml`
- ECR repositories created for each service

## GitHub Secrets required
| Secret | Value |
|--------|-------|
| `AWS_ROLE_ARN` | IAM role ARN with ECR push permissions (OIDC) |

## One-time setup

1. Create ECR repositories:
```bash
aws ecr create-repository --repository-name banking/account-service
aws ecr create-repository --repository-name banking/transaction-service
aws ecr create-repository --repository-name banking/frontend
```

2. Update `helm/banking-app/values.yaml`:
   - Set `registry` to your ECR registry URL

3. Populate secrets (never commit real values):
```bash
kubectl create secret generic banking-secrets -n banking \
  --from-literal=JWT_SECRET=<your-secret> \
  --from-literal=DATABASE_URL_ACCOUNT=postgresql://user:pass@rds-endpoint:5432/banking_accounts \
  --from-literal=DATABASE_URL_TRANSACTION=postgresql+asyncpg://user:pass@rds-endpoint:5432/banking_transactions \
  --from-literal=REDIS_PASSWORD=
```

4. Apply ArgoCD application:
```bash
kubectl apply -f argocd/application.yaml
```

## How it works

```
git push main
    │
    ▼
GitHub Actions
    ├── npm/pip install + test
    ├── docker build
    ├── Trivy scan (results → GitHub Security tab)
    ├── docker push → ECR
    └── sed image tag in helm/values.yaml → git commit + push
                                │
                                ▼
                        ArgoCD detects values.yaml change
                                │
                                ▼
                        helm upgrade → rolling deploy in K8s
```
