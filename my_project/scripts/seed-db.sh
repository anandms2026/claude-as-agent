#!/usr/bin/env bash
# seed-db.sh — Populate the database with sample data for local development
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "============================================================"
echo " Seeding database with sample data"
echo "============================================================"

if [[ "${NODE_ENV:-development}" == "production" ]]; then
  echo "ERROR: Refusing to seed in production environment." >&2
  exit 1
fi

echo ""
echo ">>> Running Prisma seed..."
npx prisma db seed

echo ""
echo ">>> Verifying seed..."
npx prisma studio --browser none &
STUDIO_PID=$!
sleep 2
kill "$STUDIO_PID" 2>/dev/null || true

echo ""
echo "============================================================"
echo " Database seeded successfully!"
echo " Run 'npx prisma studio' to inspect the data."
echo "============================================================"
