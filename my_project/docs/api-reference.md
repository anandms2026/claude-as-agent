# API Reference

## Authentication

All protected endpoints require a JWT Bearer token issued by Supabase Auth.

```
Authorization: Bearer <access_token>
```

Obtain a token by calling `POST /auth/v1/token` on the Supabase REST API, or use the
`authService.login()` helper in `src/services/auth.ts`.

Tokens expire after 1 hour. Use `authService.refreshToken()` to renew silently.

---

## Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/dashboard` | Required | Dashboard stats and recent activity |
| GET | `/api/search` | Required | Full-text search across resources |
| GET | `/api/users/:id` | Required | Get a user by ID |
| PUT | `/api/users/:id` | Required | Update user profile |
| DELETE | `/api/users/:id` | Required (admin) | Soft-delete a user |

---

## GET /api/dashboard

Returns key metrics and recent activity for the authenticated user's organization.

**Response `200 OK`**

```json
{
  "data": {
    "stats": [
      { "label": "Total Users", "value": 1234, "change": 5.2 },
      { "label": "Active Sessions", "value": 87, "unit": "sessions" }
    ],
    "recentActivity": [
      {
        "id": "uuid",
        "actor": "alice@example.com",
        "action": "created",
        "resource": "Project Alpha",
        "timestamp": "2026-04-04T10:30:00Z"
      }
    ]
  },
  "status": 200,
  "ok": true
}
```

---

## GET /api/search

Full-text search. Returns up to 20 results.

**Query Parameters**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `q` | string | Yes | Search query (min 2 characters) |
| `page` | integer | No | Page number (default: 1) |
| `pageSize` | integer | No | Results per page (default: 20, max: 100) |

**Response `200 OK`**

```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Result title",
      "description": "Short description",
      "url": "/resources/uuid"
    }
  ],
  "status": 200,
  "ok": true
}
```

---

## Error Responses

All errors follow the `ErrorResponse` schema:

```json
{
  "message": "Human-readable error message",
  "code": "ERROR_CODE",
  "statusCode": 404,
  "details": {
    "fieldName": ["Validation message"]
  }
}
```

| Status | Code | Meaning |
|--------|------|---------|
| 400 | `BAD_REQUEST` | Invalid request body or parameters |
| 401 | `UNAUTHORIZED` | Missing or invalid Bearer token |
| 403 | `FORBIDDEN` | Authenticated but not authorized |
| 404 | `NOT_FOUND` | Resource does not exist |
| 422 | `VALIDATION_ERROR` | Input validation failed (`details` populated) |
| 500 | `INTERNAL_ERROR` | Unexpected server error |

---

## MCP Agent Tool

The Python agent is exposed as an MCP tool via `agent/mcp_server.py`.

**Tool: `run_agent`**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `query` | string | Yes | Natural-language instruction |
| `bearer_token` | string | No | Forwarded to any REST API calls the agent makes |

**Example (MCP client call)**
```python
result = await session.call_tool("run_agent", arguments={
    "query": "Fetch the latest GitHub release for anthropics/claude-code"
})
```
