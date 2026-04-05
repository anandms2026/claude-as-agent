Deploy the application using the scripts/deploy.sh script.

Before deploying, run the following pre-flight checks in order:

1. `npm run lint` — must exit 0
2. `npm run typecheck` — must exit 0
3. `npm test -- --passWithNoTests` — all tests must pass

If any check fails, **stop immediately** and report the failure. Do not proceed with deployment.

If all checks pass:
1. Read `scripts/deploy.sh` and explain what it will do
2. Ask for confirmation before executing
3. Run `bash scripts/deploy.sh`
4. Report the deployment outcome and any post-deploy verification steps
