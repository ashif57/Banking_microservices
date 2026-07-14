# NexBank — Banking Microservices

Production-style banking application built for deployment practice.

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      Browser / Client                        │
└────────────────────────────┬─────────────────────────────────┘
                             │ :80 / LoadBalancer
┌────────────────────────────▼─────────────────────────────────┐
│                Frontend  (React + Nginx)                     │
│  /api/auth, /api/accounts  ──► account-service:3001          │
│  /api/transactions         ──► transaction-service:8000      │
└────────────────────────────────────────────────────────────-─┘
          │                                  │
┌─────────▼──────────────┐    ┌──────────────▼────────────────┐
│   Account Service      │    │    Transaction Service        │
│   Node.js + Express    │    │    Python + FastAPI           │
│   Sequelize ORM        │◄───│    SQLAlchemy (async)         │
│   Port 3001            │    │    Port 8000                  │
└────────┬───────────────┘    └──────────────┬────────────────┘
         │                                   │
┌────────▼───────────────────────────────────▼────────────────┐
│              PostgreSQL 16  (RDS-ready)                      │
│  banking_accounts  |  banking_transactions                   │
└──────────────────────────────────────────────────────────────┘
         │                                   │
┌────────▼───────────────────────────────────▼────────────────┐
│          Redis 7.2  (StatefulSet in k8s)                     │
│  JWT cache  |  account list cache  |  KEDA scaling queues    │
└──────────────────────────────────────────────────────────────┘
```

## Stack

| Layer               | Technology                                        |
|---------------------|---------------------------------------------------|
| Frontend            | React 18 + Vite + Nginx                           |
| Account Service     | Node.js 20 + Express + Sequelize + pg             |
| Transaction Service | Python 3.12 + FastAPI + SQLAlchemy + asyncpg      |
| Database            | PostgreSQL 16 (docker-compose) / AWS RDS (prod)   |
| Cache / Session     | Redis 7.2 — StatefulSet in k8s                    |
| Autoscaling         | Kubernetes HPA + KEDA (Redis queue-based)         |
| DB Migrations       | Sequelize sync (Node) · Alembic (Python)          |

## Quick Start — Docker Compose

```bash
# Build and start all services
docker-compose up --build

# Open the app
open http://localhost
```

Services:
- App: http://localhost
- Account Service API: http://localhost:3001
- Transaction Service API: http://localhost:8000
- FastAPI docs: http://localhost:8000/docs
- PostgreSQL: localhost:5432

## Local Development

### Node Backend (Account Service)
```bash
cd node_backend
npm install
cp .env.example .env   # edit DB/Redis connection strings
npm run dev            # starts with nodemon
```

### Python Backend (Transaction Service)
```bash
cd python_backend
pip install -r requirements.txt
cp .env.example .env   # edit DB/Redis connection strings

# Run Alembic migrations
alembic upgrade head

uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
```

## Kubernetes Deployment

### Prerequisites
```bash
# 1. Have a running cluster (minikube, EKS, GKE, etc.)
# 2. Build and push images
docker build -t your-registry/banking/account-service:latest ./node_backend
docker build -t your-registry/banking/transaction-service:latest ./python_backend
docker build -t your-registry/banking/frontend:latest ./frontend

docker push your-registry/banking/account-service:latest
docker push your-registry/banking/transaction-service:latest
docker push your-registry/banking/frontend:latest

# 3. Update image references in k8s/*/deployment.yaml

# 4. Deploy everything
bash k8s/deploy.sh
```

### KEDA Setup (optional but recommended)
```bash
# Install KEDA operator
kubectl apply --server-side \
  -f https://github.com/kedacore/keda/releases/download/v2.14.0/keda-2.14.0.yaml

# Then run deploy.sh and answer 'y' to the KEDA prompt
bash k8s/deploy.sh
```

### Switching to AWS RDS
1. Create an RDS PostgreSQL instance
2. Update `banking-secrets` in `k8s/secret.yaml`:
   ```yaml
   DATABASE_URL_ACCOUNT:      postgresql://user:pass@your-rds-endpoint:5432/banking_accounts
   DATABASE_URL_TRANSACTION:  postgresql+asyncpg://user:pass@your-rds-endpoint:5432/banking_transactions
   ```
3. Set `DB_SSL: "true"` in `k8s/configmap.yaml`
4. Delete the postgres Deployment — it's no longer needed

## k8s Resource Map

```
k8s/
├── namespace.yaml
├── configmap.yaml
├── secret.yaml
├── deploy.sh
├── postgres/
│   ├── postgres-pvc.yaml          PersistentVolumeClaim (10Gi)
│   └── postgres-deployment.yaml   Deployment + Service (dev only)
├── redis/
│   ├── redis-statefulset.yaml     StatefulSet with PVC template (2Gi)
│   └── redis-service.yaml         Headless + ClusterIP services
├── account-service/
│   ├── deployment.yaml            Deployment (min 2 replicas)
│   ├── service.yaml               ClusterIP
│   ├── hpa.yaml                   HPA — CPU 70% / Memory 80%
│   └── keda-scaledobject.yaml     KEDA — Redis queue + CPU
├── transaction-service/
│   ├── deployment.yaml            Deployment (min 2 replicas)
│   ├── service.yaml               ClusterIP
│   ├── hpa.yaml                   HPA — CPU 70% / Memory 80%
│   └── keda-scaledobject.yaml     KEDA — Redis queue + CPU
└── frontend/
    ├── deployment.yaml            Deployment (min 2 replicas)
    ├── service.yaml               LoadBalancer
    └── hpa.yaml                   HPA — CPU 80%
```

## API Reference

### Account Service (Node) — :3001
| Method | Endpoint                  | Auth | Description           |
|--------|---------------------------|------|-----------------------|
| POST   | /api/auth/register        | —    | Register user         |
| POST   | /api/auth/login           | —    | Login, returns JWT    |
| GET    | /api/auth/me              | JWT  | Current user profile  |
| GET    | /api/accounts             | JWT  | List user accounts    |
| POST   | /api/accounts             | JWT  | Open new account      |
| GET    | /api/accounts/:id         | JWT  | Account detail        |
| PATCH  | /api/accounts/:id/balance | JWT  | Update balance (internal) |

### Transaction Service (Python) — :8000
| Method | Endpoint          | Auth | Description           |
|--------|-------------------|------|-----------------------|
| GET    | /api/transactions | JWT  | Transaction history   |
| POST   | /api/transactions | JWT  | New transaction       |
| GET    | /health           | —    | Health check          |
| GET    | /docs             | —    | Swagger UI            |

## Design Notes

- **PostgreSQL DECIMAL(18,2)** is used for all monetary values — never float
- **Row-level locking** (`SELECT FOR UPDATE`) in the balance update prevents race conditions
- **Redis** caches JWT user lookups (1 hour TTL) and account/transaction lists (30 second TTL)
- **Redis StatefulSet** provides stable network identity and persistent storage in k8s
- **KEDA** extends k8s HPA by scaling on Redis list length — scale to zero is possible for non-critical services
- **RDS-ready** — `DB_SSL=true` and connection string swap is all that's needed to move to RDS
