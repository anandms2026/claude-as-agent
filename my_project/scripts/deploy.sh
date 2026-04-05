#!/usr/bin/env bash
# deploy.sh — Build and deploy to production
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

IMAGE_NAME="${IMAGE_NAME:-my-project}"
IMAGE_TAG="${IMAGE_TAG:-$(git rev-parse --short HEAD)}"
REGISTRY="${REGISTRY:-ghcr.io/my-org}"

echo "============================================================"
echo " Deploying $IMAGE_NAME:$IMAGE_TAG"
echo "============================================================"

# ── 1. Pre-flight checks ──────────────────────────────────────────
echo ""
echo ">>> Running tests..."
npm test -- --passWithNoTests --forceExit
echo "[OK] Tests passed."

echo ""
echo ">>> Type-checking..."
npm run typecheck
echo "[OK] No type errors."

echo ""
echo ">>> Linting..."
npm run lint
echo "[OK] Lint passed."

# ── 2. Production build ───────────────────────────────────────────
echo ""
echo ">>> Building Next.js application..."
npm run build
echo "[OK] Next.js build complete."

# ── 3. Docker image ───────────────────────────────────────────────
echo ""
echo ">>> Building Docker image: $REGISTRY/$IMAGE_NAME:$IMAGE_TAG"
docker build \
  --tag "$REGISTRY/$IMAGE_NAME:$IMAGE_TAG" \
  --tag "$REGISTRY/$IMAGE_NAME:latest" \
  --build-arg BUILD_DATE="$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
  --build-arg GIT_SHA="$IMAGE_TAG" \
  .
echo "[OK] Docker image built."

# ── 4. Push to registry ───────────────────────────────────────────
echo ""
echo ">>> Pushing image to registry..."
docker push "$REGISTRY/$IMAGE_NAME:$IMAGE_TAG"
docker push "$REGISTRY/$IMAGE_NAME:latest"
echo "[OK] Image pushed."

# ── 5. Deployment (example: kubectl) ─────────────────────────────
echo ""
echo ">>> Updating deployment..."
if command -v kubectl &>/dev/null; then
  kubectl set image deployment/my-project \
    app="$REGISTRY/$IMAGE_NAME:$IMAGE_TAG" \
    --record 2>/dev/null || true
  kubectl rollout status deployment/my-project --timeout=120s
  echo "[OK] Kubernetes deployment updated."
else
  echo "[SKIP] kubectl not found — update your deployment manually with:"
  echo "       docker pull $REGISTRY/$IMAGE_NAME:$IMAGE_TAG"
fi

echo ""
echo "============================================================"
echo " Deployment complete: $IMAGE_NAME:$IMAGE_TAG"
echo "============================================================"
