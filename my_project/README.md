# my-project

![CI](https://github.com/my-org/my-project/actions/workflows/ci.yml/badge.svg)
![Coverage](https://img.shields.io/badge/coverage-80%25-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

A full-stack TypeScript web application with an integrated AI agent layer.

**Stack**: Next.js 14 · TypeScript · Tailwind · Supabase · Prisma · tRPC · LangGraph · Claude claude-opus-4-6

---

## Quick Start

```bash
# 1. Clone
git clone https://github.com/my-org/my-project.git
cd my-project

# 2. Install all dependencies (Node + Python) and configure .env
bash scripts/setup.sh

# 3. Edit .env with your API keys
#    Required: ANTHROPIC_API_KEY, DATABASE_URL, NEXT_PUBLIC_SUPABASE_*

# 4. Start the web server
npm run dev
# → http://localhost:3000

# 5. (Optional) Run the AI agent demo
source .venv/bin/activate
python agent/mcp_client.py "What is the current Bitcoin price?"
```

---

## Features

- **Authentication** — Supabase Auth with JWT sessions and secure cookie handling
- **Type-safe API** — tRPC end-to-end type safety between client and server
- **Database** — Prisma ORM on Supabase PostgreSQL with parameterized queries
- **AI Agent** — LangGraph StateGraph agent powered by Claude claude-opus-4-6
- **MCP Integration** — Agent exposed as an MCP tool for Claude Code to call
- **Testing** — Jest unit + integration tests, Playwright e2e tests

---

## Project Structure

```
my_project/
├── src/               # TypeScript Next.js application
│   ├── components/    # React UI components
│   ├── services/      # API, Auth, Database clients
│   ├── utils/         # Shared utilities (logger, validators, helpers)
│   └── types/         # Shared TypeScript types
├── agent/             # Python AI agent layer
│   ├── langgraph_agent.py  # LangGraph StateGraph agent
│   ├── mcp_server.py       # MCP stdio server
│   ├── mcp_client.py       # MCP client demo
│   └── tools/              # Agent tools
├── tests/             # Test suite
│   ├── unit/          # Jest unit tests
│   ├── integration/   # Jest + msw integration tests
│   └── e2e/           # Playwright e2e tests
├── skills/            # Claude Code skill definitions
├── agentx/            # Agent configuration YAMLs
├── docs/              # Architecture, API reference, onboarding
└── scripts/           # setup.sh, deploy.sh, seed-db.sh
```

---

## Development Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Run Jest tests |
| `npx playwright test` | Run e2e tests |
| `bash scripts/deploy.sh` | Deploy to production |

---

## Contributing

1. Branch from `main`: `git checkout -b feat/my-feature`
2. Write tests first (TDD)
3. Run `npm run lint && npm run typecheck && npm test`
4. Open a PR — never commit directly to `main`
5. Use [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `chore:`, etc.

See [docs/onboarding.md](docs/onboarding.md) for the full setup guide.

---

## License

MIT
