# Architecture Overview

## Component Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                          Browser                                │
│  ┌───────────────┐   ┌───────────────┐   ┌──────────────────┐  │
│  │  LoginForm    │   │  Dashboard    │   │   SearchBar      │  │
│  │  (auth/)      │   │  (dashboard/) │   │   (search/)      │  │
│  └───────┬───────┘   └───────┬───────┘   └────────┬─────────┘  │
│          └───────────────────┴────────────────────┘            │
│                              │ tRPC calls                       │
└──────────────────────────────┼──────────────────────────────────┘
                               │ HTTPS
┌──────────────────────────────┼──────────────────────────────────┐
│                   Next.js App Router (server)                   │
│          ┌────────────────────────────────────┐                 │
│          │           tRPC Router              │                 │
│          │  ┌──────────┐  ┌───────────────┐  │                 │
│          │  │  Auth    │  │  Data routes  │  │                 │
│          │  │(Supabase)│  │  (Prisma ORM) │  │                 │
│          │  └──────────┘  └───────┬───────┘  │                 │
│          └──────────────────────┬─┴───────────┘                 │
└─────────────────────────────────┼───────────────────────────────┘
                                  │ SQL (TLS)
┌─────────────────────────────────┼───────────────────────────────┐
│                  Supabase (PostgreSQL + Auth)                    │
└─────────────────────────────────────────────────────────────────┘

  Separately:
┌────────────────────────────────────────────────────────────────┐
│                     AI Agent Layer (Python)                    │
│  ┌──────────────────────┐   ┌──────────────────────────────┐  │
│  │  mcp_server.py       │   │  langgraph_agent.py          │  │
│  │  (stdio MCP server)  │──▶│  (StateGraph + Claude Opus)  │  │
│  └──────────────────────┘   └──────────────┬───────────────┘  │
│                                             │ async HTTP       │
│                             ┌───────────────▼──────────────┐  │
│                             │  rest_api_tool.py             │  │
│                             │  (httpx async client)         │  │
│                             └──────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
```

## Data Flow

### User Login
1. User submits email + password in `LoginForm`
2. `authService.login()` calls `supabase.auth.signInWithPassword()`
3. Supabase validates credentials and returns a JWT session
4. JWT is stored and sent as `Authorization: Bearer` header on subsequent API calls
5. tRPC procedures validate the session via `ctx.session`

### Dashboard Load
1. `Dashboard` component mounts and calls `apiService.get('/api/dashboard')`
2. Next.js tRPC route validates the session and queries Prisma
3. Prisma translates to parameterized PostgreSQL queries via Supabase connection pool
4. Response is paginated and returned as `PaginatedResponse<T>`

### Agent Query (via MCP)
1. Claude Code (or any MCP client) sends a `run_agent` tool call to `mcp_server.py`
2. `mcp_server.py` invokes `run_agent(query)` from `langgraph_agent.py`
3. The LangGraph StateGraph calls Claude claude-opus-4-6 with the query and tool definitions
4. If Claude requests a `rest_api` tool call, `rest_api_tool.py` executes the HTTP request
5. The tool result is fed back to Claude, which continues until it produces a final text response
6. The response is returned to the MCP client

## Deployment Topology

```
[GitHub Actions CI]
    ├── npm test + npm run typecheck
    ├── docker build (multi-stage)
    └── docker push → registry

[Production]
    ├── Next.js container  (port 3000)
    ├── Python agent container (stdio only, accessed via MCP)
    └── Supabase (managed cloud)
```

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| tRPC over REST for the web layer | End-to-end type safety without code generation |
| Supabase for auth | Row-Level Security and JWT issuance out of the box |
| LangGraph for agent loop | Explicit state transitions; easy to add more tools |
| stdio MCP transport | No extra network port; secure by default |
| Prisma ORM | Parameterized queries by default; prevents SQL injection |
