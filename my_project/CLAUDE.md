# CLAUDE.md — Project Memory

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5.x |
| Styling | Tailwind CSS 3.x |
| Database | Supabase (PostgreSQL) |
| ORM | Prisma 5.x |
| API Layer | tRPC v11 |
| Auth | Supabase Auth |
| Testing | Jest + Playwright |
| AI Agent | LangGraph + Anthropic SDK |

## Conventions

- **Test-first**: Write tests before implementation (TDD). At minimum write the test file skeleton before opening a PR.
- **Commits**: Follow [Conventional Commits](https://www.conventionalcommits.org/) — `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`.
- **Branching**: Never commit directly to `main`. All changes via feature branches + PR.
- **Pre-PR checklist**: Run `npm run lint` and `npm run typecheck` before opening any PR. Both must pass with zero errors.
- **Code style**: 2-space indent, single quotes, trailing commas (ES5), 100-char line limit.

## Architecture

```
Browser (Next.js App Router)
  └── tRPC Client
        └── tRPC Router (server-side)
              ├── Supabase Auth (session management)
              ├── Prisma ORM → Supabase PostgreSQL
              └── External APIs (via src/services/api.ts)

AI Agent Layer (Python)
  ├── LangGraph StateGraph agent (agent/langgraph_agent.py)
  ├── RestApiTool (agent/tools/rest_api_tool.py)
  └── MCP Server (agent/mcp_server.py) ← exposed via .mcp.json
```

Data flows: User → Next.js → tRPC → Prisma → Supabase. Agent queries come in via MCP and execute the LangGraph agent loop.

## Security Rules

1. **No secrets in code**: All credentials must live in `.env` (never committed). Use `.env.example` as the template.
2. **Validate all user inputs**: Use `zod` schemas for every tRPC input. Use `src/utils/validators.ts` for raw string validation.
3. **Parameterized queries only**: Never concatenate user data into SQL. Prisma enforces this by default — do not use `$queryRawUnsafe`.
4. **Auth on every route**: All tRPC procedures must call `ctx.session` and throw `UNAUTHORIZED` if the user is not authenticated, unless explicitly marked `publicProcedure`.
5. **Dependency hygiene**: Run `npm audit` weekly. Do not merge PRs that introduce high/critical vulnerabilities without a documented mitigation.
