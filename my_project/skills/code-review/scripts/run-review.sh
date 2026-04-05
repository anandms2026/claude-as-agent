#!/usr/bin/env bash
# run-review.sh — Static analysis runner for code review skill
set -euo pipefail

ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$ROOT"

echo "============================================================"
echo " Code Review: Static Analysis"
echo "============================================================"

# ── 1. ESLint ────────────────────────────────────────────────────
echo ""
echo ">>> ESLint"
if npx eslint . --ext .ts,.tsx --max-warnings 0 2>&1; then
  echo "[PASS] ESLint: no issues"
else
  echo "[FAIL] ESLint: issues found (see above)"
fi

# ── 2. TypeScript type-check ─────────────────────────────────────
echo ""
echo ">>> TypeScript"
if npx tsc --noEmit 2>&1; then
  echo "[PASS] TypeScript: no type errors"
else
  echo "[FAIL] TypeScript: type errors found (see above)"
fi

# ── 3. Jest with coverage ────────────────────────────────────────
echo ""
echo ">>> Jest (with coverage)"
if npx jest --coverage --passWithNoTests 2>&1; then
  echo "[PASS] Jest: all tests passed"
else
  echo "[FAIL] Jest: test failures (see above)"
fi

echo ""
echo "============================================================"
echo " Static analysis complete"
echo "============================================================"
