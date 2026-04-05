Run scripts/setup.sh to initialize the development environment.

Steps:
1. Check prerequisites:
   - `node --version` (requires >= 18)
   - `python --version` (requires >= 3.11)
   - `docker --version` (optional, warn if missing)
2. Read `scripts/setup.sh` and show the user what it will do
3. Run `bash scripts/setup.sh`
4. Verify the setup succeeded:
   - Check `node_modules/` exists
   - Check `.venv/` or `venv/` exists
   - Check `.env` was created from `.env.example`
5. Print the "next steps" section from docs/onboarding.md
