Generate a complete production-ready Claude Code workspace project structure exactly as described below. Create ALL directories and ALL files with realistic sample content. Do not skip any file.

## Project Structure to Generate

```
my_project/
├── CLAUDE.md
├── .claude/
│   ├── settings.json
│   ├── settings.local.json
│   └── commands/
│       ├── review.md
│       ├── deploy.md
│       ├── test-skill.md
│       └── bootstrap.md
├── skills/
│   ├── code-review/
│   │   ├── SKILL.md
│   │   ├── scripts/
│   │   │   └── run-review.sh
│   │   ├── references/
│   │   │   └── style-guide.md
│   │   └── assets/
│   │       └── checklist.md
│   ├── text-writer/
│   │   └── SKILL.md
│   ├── security-audit/
│   │   └── SKILL.md
│   └── refactor/
│       └── SKILL.md
├── agentx/
│   ├── code-reviewer.yml
│   ├── test-writer.yml
│   ├── security-auditor.yml
│   └── shoops-sre.yml
├── plugins/
│   ├── manifest.json
│   └── my-plugin/
│       └── index.js
├── .mcp.json
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   └── LoginForm.tsx
│   │   ├── dashboard/
│   │   │   └── Dashboard.tsx
│   │   └── search/
│   │       └── SearchBar.tsx
│   ├── services/
│   │   ├── api.ts
│   │   ├── auth.ts
│   │   └── database.ts
│   ├── utils/
│   │   ├── logger.ts
│   │   ├── validators.ts
│   │   └── helpers.ts
│   ├── types/
│   │   └── index.ts
│   └── index.ts
├── agent/
│   ├── langgraph_agent.py
│   ├── tools/
│   │   └── rest_api_tool.py
│   ├── mcp_server.py
│   └── mcp_client.py
├── tests/
│   ├── unit/
│   │   └── validators.test.ts
│   ├── integration/
│   │   └── api.test.ts
│   └── e2e/
│       └── login.test.ts
├── docs/
│   ├── architecture.md
│   ├── api-reference.md
│   └── onboarding.md
├── scripts/
│   ├── setup.sh
│   ├── deploy.sh
│   └── seed-db.sh
├── package.json
├── tsconfig.json
├── requirements.txt
├── .env.example
├── .gitignore
├── Dockerfile
└── README.md
```

## Content Requirements for Each File

### CLAUDE.md
Project memory file with: Tech Stack (Next.js 14, TypeScript, Tailwind, Supabase, Prisma, tRPC), Conventions (write tests before code, conventional commits, never commit to main, run lint + typecheck before PR), Architecture description, Security rules (no secrets in code, validate all user inputs, parameterized queries only).

### .claude/settings.json
Valid JSON with: permissions (allow/deny arrays), hooks (PreToolUse with safety check, PostToolUse with npm run lint for Write events), env vars (MAX_THINKING_TOKENS: "10000", CLAUDE_AUTOCOMPACT_PCT_OVERRIDE: "50").

### .claude/settings.local.json
Local overrides JSON with a personal API key placeholder and debug mode true.

### .claude/commands/review.md
Slash command prompt: perform a thorough code review of $ARGUMENTS checking for bugs, security issues, performance problems, and style violations.

### .claude/commands/deploy.md
Slash command prompt: deploy the application using the scripts/deploy.sh script, first running tests and lint checks.

### .claude/commands/test-skill.md
Slash command prompt: run the full test suite for $ARGUMENTS and report results with coverage.

### .claude/commands/bootstrap.md
Slash command prompt: run scripts/setup.sh to initialize the development environment.

### skills/code-review/SKILL.md
Skill definition with frontmatter: name, description, trigger keywords (review, audit, check code). Instructions for performing systematic code review. References to the checklist asset.

### skills/code-review/scripts/run-review.sh
Bash script that runs eslint, tsc --noEmit, and jest with coverage.

### skills/code-review/references/style-guide.md
Coding style guide with TypeScript conventions, naming rules, and import ordering.

### skills/code-review/assets/checklist.md
Code review checklist covering: correctness, security, performance, readability, tests.

### skills/text-writer/SKILL.md
Skill for generating technical documentation and content.

### skills/security-audit/SKILL.md
Skill for performing security audits: OWASP checks, dependency scanning, secret detection.

### skills/refactor/SKILL.md
Skill for refactoring code: improve readability, reduce complexity, apply patterns.

### agentx/code-reviewer.yml
Agent definition YAML with: name, model (claude-opus-4-6), system prompt, tools list, max_tokens.

### agentx/test-writer.yml
Agent definition YAML for generating comprehensive test suites.

### agentx/security-auditor.yml
Agent definition YAML for security analysis with specific OWASP tool references.

### agentx/shoops-sre.yml
Agent definition YAML for SRE/DevOps tasks: monitoring, alerting, incident response.

### plugins/manifest.json
Plugin manifest with: name, version, description, entry point, permissions.

### plugins/my-plugin/index.js
Sample plugin that exports a simple transformation function.

### .mcp.json
MCP server config with: github server (type: stdio, npx @anthropic/mcp-github with GITHUB_TOKEN env), postgres server (type: stdio, npx @anthropic/mcp-postgres with DATABASE_URL env), and the local agent MCP server (type: stdio, command: python agent/mcp_server.py).

### src/components/auth/LoginForm.tsx
React component with email/password form, form validation, and submit handler using auth service.

### src/components/dashboard/Dashboard.tsx
React dashboard component showing stats cards and recent activity.

### src/components/search/SearchBar.tsx
React search component with debounced input and results dropdown.

### src/services/api.ts
TypeScript API service class with methods: get, post, put, delete. Uses fetch with base URL from env. Handles auth headers and error responses.

### src/services/auth.ts
TypeScript auth service with: login, logout, getCurrentUser, refreshToken methods using Supabase.

### src/services/database.ts
TypeScript database service wrapping Prisma client with common query helpers.

### src/utils/logger.ts
TypeScript logger utility with log levels (debug, info, warn, error) and structured JSON output.

### src/utils/validators.ts
TypeScript validation functions: isEmail, isStrongPassword, isUUID, sanitizeInput.

### src/utils/helpers.ts
TypeScript helper utilities: formatDate, truncateString, debounce, deepClone.

### src/types/index.ts
TypeScript type definitions: User, AuthToken, ApiResponse<T>, PaginatedResponse<T>, ErrorResponse.

### src/index.ts
Main application entry point that initializes services and exports.

### agent/langgraph_agent.py
**CRITICAL - Full implementation required:**
```python
# LangGraph agent using StateGraph
# - Uses claude-opus-4-6 via Anthropic SDK
# - Has RestApiTool registered
# - Agent loop: call model -> if tool call -> execute tool -> loop back
# - Exports: create_agent(), run_agent(query: str) -> str
```

### agent/tools/rest_api_tool.py
**CRITICAL - Full implementation required:**
```python
# Tool that makes HTTP requests to external REST APIs
# Parameters:
#   - url: str (required) - the API endpoint
#   - method: str (default: "GET") - HTTP method
#   - headers: dict (optional) - additional headers
#   - body: dict (optional) - request body for POST/PUT
#   - bearer_token: str (optional) - if provided, adds Authorization: Bearer {token} header
# Uses httpx for async requests
# Returns: dict with status_code, headers, body
```

### agent/mcp_server.py
**CRITICAL - Full implementation required:**
```python
# MCP Server using FastMCP or mcp library
# Exposes the LangGraph agent as an MCP tool called "run_agent"
# Tool input: { "query": string, "bearer_token": string (optional) }
# Tool output: agent response string
# Runs as stdio server
```

### agent/mcp_client.py
**CRITICAL - Full implementation required:**
```python
# MCP Client that connects to the mcp_server.py
# Demonstrates:
#   1. Starting the server subprocess
#   2. Listing available tools
#   3. Calling run_agent tool with a sample query
#   4. Printing the result
```

### tests/unit/validators.test.ts
Jest unit tests for all validator functions with edge cases.

### tests/integration/api.test.ts
Integration tests for API service using msw (mock service worker) for HTTP mocking.

### tests/e2e/login.test.ts
Playwright e2e test for the login flow.

### docs/architecture.md
Architecture overview with component diagram description, data flow, and deployment topology.

### docs/api-reference.md
API reference with endpoints, request/response schemas, and authentication docs.

### docs/onboarding.md
Developer onboarding guide: prerequisites, local setup steps, env vars, running tests, common commands.

### scripts/setup.sh
Shell script: install node deps, install python deps, copy .env.example to .env, run database migrations.

### scripts/deploy.sh
Shell script: run tests, build, push docker image, deploy to production.

### scripts/seed-db.sh
Shell script: seed database with sample data using Prisma seed.

### package.json
Valid JSON with: name "my-project", version "1.0.0", scripts (dev, build, test, lint, typecheck), dependencies (next, react, @supabase/supabase-js, @prisma/client, zod), devDependencies (typescript, jest, @testing-library/react, playwright, eslint).

### tsconfig.json
TypeScript config with strict mode, paths aliases (@/components, @/services, @/utils, @/types), target ES2022.

### requirements.txt
Python dependencies: langgraph, anthropic, httpx, mcp, fastmcp, python-dotenv.

### .env.example
Template with: ANTHROPIC_API_KEY, DATABASE_URL, GITHUB_TOKEN, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NODE_ENV=development.

### .gitignore
Standard gitignore for Node.js + Python + Next.js: node_modules, .env, .next, __pycache__, *.pyc, .venv, dist, coverage.

### Dockerfile
Multi-stage Dockerfile: Node build stage for Next.js, Python stage for agent, final combined image.

### README.md
Project README with: badges, description, quick start (clone, install, env setup, run), project structure overview, contributing guide.

## Instructions

1. Create the directory `my_project/` in the current working directory
2. Create every single file listed above with realistic, complete content (not placeholders)
3. The agent/, langgraph_agent.py, rest_api_tool.py, mcp_server.py, and mcp_client.py files must have FULL working Python code
4. After creating all files, print a summary tree of what was created
5. Print next steps: how to install dependencies and run the agent
