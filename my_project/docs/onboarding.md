# Developer Onboarding Guide

Welcome to the project! Follow these steps to get a fully working local development environment.

## Prerequisites

| Tool | Minimum Version | Install |
|------|----------------|---------|
| Node.js | 18.x | [nodejs.org](https://nodejs.org) or `nvm install 18` |
| npm | 9.x | Comes with Node.js |
| Python | 3.11+ | [python.org](https://python.org) or `pyenv install 3.11` |
| Docker | 24.x | [docs.docker.com](https://docs.docker.com/get-docker/) |
| Git | 2.x | `brew install git` (macOS) |

## 1. Clone the Repository

```bash
git clone https://github.com/your-org/my-project.git
cd my-project
```

## 2. Run the Setup Script

The setup script handles all installation steps automatically:

```bash
bash scripts/setup.sh
```

This will:
- Install Node.js dependencies (`npm install`)
- Create a Python virtual environment and install packages (`pip install -r requirements.txt`)
- Copy `.env.example` to `.env`
- Run Prisma database migrations

## 3. Configure Environment Variables

Open `.env` and fill in the required values:

```bash
# Required
ANTHROPIC_API_KEY=sk-ant-...        # Get from console.anthropic.com
DATABASE_URL=postgresql://...       # Your Supabase connection string
GITHUB_TOKEN=ghp_...               # Optional, for GitHub MCP server
NEXT_PUBLIC_SUPABASE_URL=https://...
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

> **Never commit `.env`** — it is in `.gitignore`.

## 4. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 5. Run the Test Suite

```bash
# Unit + integration tests
npm test

# With coverage report
npm test -- --coverage

# E2E tests (requires the dev server running)
npx playwright test
```

## 6. Run the Python Agent

```bash
# Activate virtual environment
source .venv/bin/activate   # macOS/Linux
# .venv\Scripts\activate    # Windows

# Run the agent directly
python agent/langgraph_agent.py "What is 2 + 2?"

# Run the MCP client demo
python agent/mcp_client.py "Fetch the Bitcoin price"
```

## Common Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js dev server with hot reload |
| `npm run build` | Production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm test` | Run Jest tests |
| `npx playwright test` | Run e2e tests |
| `npx prisma studio` | Open Prisma database GUI |
| `npx prisma migrate dev` | Apply pending migrations |
| `bash scripts/seed-db.sh` | Seed database with sample data |

## Common Gotchas

- **`NEXT_PUBLIC_*` variables**: Must be set at build time (they are inlined). Restart the dev server after changing them.
- **Prisma client out of sync**: If you see `PrismaClientInitializationError`, run `npx prisma generate`.
- **Supabase local vs cloud**: The project is configured for Supabase cloud. For local Supabase, update `DATABASE_URL` and auth settings accordingly.
- **Python import errors**: Make sure you've activated the virtual environment (`.venv/bin/activate`) before running agent scripts.
- **Port conflicts**: The dev server uses port 3000. If something else is on 3000, set `PORT=3001` in `.env`.
