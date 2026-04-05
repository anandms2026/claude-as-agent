#!/usr/bin/env bash
# setup.sh — Initialize the development environment
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "============================================================"
echo " Setting up development environment"
echo " Project root: $ROOT"
echo "============================================================"

# ── 1. Node.js dependencies ───────────────────────────────────────
echo ""
echo ">>> Installing Node.js dependencies..."
if ! command -v node &>/dev/null; then
  echo "ERROR: node not found. Install Node.js >= 18 first." >&2
  exit 1
fi
NODE_VERSION=$(node --version | cut -c2- | cut -d. -f1)
if [[ "$NODE_VERSION" -lt 18 ]]; then
  echo "ERROR: Node.js >= 18 required, got $(node --version)" >&2
  exit 1
fi
npm install
echo "[OK] Node.js dependencies installed."

# ── 2. Python virtual environment + dependencies ──────────────────
echo ""
echo ">>> Setting up Python environment..."
if ! command -v python3 &>/dev/null; then
  echo "ERROR: python3 not found. Install Python >= 3.11 first." >&2
  exit 1
fi
if [[ ! -d ".venv" ]]; then
  python3 -m venv .venv
  echo "[OK] Created .venv"
fi
source .venv/bin/activate
pip install --upgrade pip --quiet
pip install -r requirements.txt --quiet
echo "[OK] Python dependencies installed."

# ── 3. Environment file ───────────────────────────────────────────
echo ""
echo ">>> Configuring environment..."
if [[ ! -f ".env" ]]; then
  cp .env.example .env
  echo "[OK] Created .env from .env.example"
  echo "     !! Fill in your API keys and database URL in .env"
else
  echo "[SKIP] .env already exists"
fi

# ── 4. Prisma database migrations ────────────────────────────────
echo ""
echo ">>> Running database migrations..."
if [[ -f ".env" ]] && grep -q "^DATABASE_URL=postgresql" .env 2>/dev/null; then
  npx prisma migrate deploy 2>&1 || echo "[WARN] Migration skipped (DATABASE_URL not configured yet)"
else
  echo "[SKIP] DATABASE_URL not set — skipping migrations"
fi

# ── 5. Prisma client generation ───────────────────────────────────
echo ""
echo ">>> Generating Prisma client..."
npx prisma generate 2>&1 || echo "[WARN] Prisma generate failed — run after configuring DATABASE_URL"

echo ""
echo "============================================================"
echo " Setup complete!"
echo ""
echo " Next steps:"
echo "   1. Edit .env and fill in your API keys"
echo "   2. npm run dev       → start the web server"
echo "   3. source .venv/bin/activate && python agent/mcp_client.py"
echo "============================================================"
