#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────
# deploy.sh — Apply all Kubernetes manifests in dependency order
# Usage:
#   ./k8s/deploy.sh              # apply everything
#   ./k8s/deploy.sh --dry-run    # dry run
# ─────────────────────────────────────────────────────────────
set -euo pipefail

DRY_RUN=""
if [[ "${1:-}" == "--dry-run" ]]; then
  DRY_RUN="--dry-run=client"
  echo "🔍 Dry-run mode"
fi

KUBECTL="kubectl apply $DRY_RUN -f"

echo "🚀 Deploying NexBank to Kubernetes..."

echo "  ▸ Namespace"
$KUBECTL k8s/namespace.yaml

echo "  ▸ ConfigMap & Secrets"
$KUBECTL k8s/configmap.yaml
$KUBECTL k8s/secret.yaml

echo "  ▸ PostgreSQL"
$KUBECTL k8s/postgres/postgres-pvc.yaml
$KUBECTL k8s/postgres/postgres-deployment.yaml

echo "  ▸ Redis StatefulSet"
$KUBECTL k8s/redis/redis-service.yaml
$KUBECTL k8s/redis/redis-statefulset.yaml

echo "  ▸ Waiting for Redis to be ready..."
kubectl rollout status statefulset/redis -n banking --timeout=90s

echo "  ▸ Account Service"
$KUBECTL k8s/account-service/deployment.yaml
$KUBECTL k8s/account-service/service.yaml

echo "  ▸ Transaction Service"
$KUBECTL k8s/transaction-service/deployment.yaml
$KUBECTL k8s/transaction-service/service.yaml

echo "  ▸ Frontend"
$KUBECTL k8s/frontend/deployment.yaml
$KUBECTL k8s/frontend/service.yaml

echo ""
echo "  ▸ HPA (standard — skip if using KEDA)"
$KUBECTL k8s/account-service/hpa.yaml
$KUBECTL k8s/transaction-service/hpa.yaml
$KUBECTL k8s/frontend/hpa.yaml

echo ""
read -p "  Install KEDA ScaledObjects? (requires KEDA operator) [y/N] " yn
if [[ "${yn,,}" == "y" ]]; then
  echo "  ▸ KEDA ScaledObjects"
  # Remove plain HPAs first — KEDA manages its own HPA
  kubectl delete hpa account-service-hpa transaction-service-hpa -n banking --ignore-not-found
  $KUBECTL k8s/account-service/keda-scaledobject.yaml
  $KUBECTL k8s/transaction-service/keda-scaledobject.yaml
fi

echo ""
echo "✅ Deployment complete."
kubectl get pods -n banking
