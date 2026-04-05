"""
mcp_server.py — MCP Server that exposes the LangGraph agent as an MCP tool.

Tool exposed
------------
  run_agent
    input:  { "query": string, "bearer_token": string (optional) }
    output: agent response string

Transport: stdio (compatible with .mcp.json `type: stdio` config)

Usage
-----
  python agent/mcp_server.py
"""

from __future__ import annotations

import asyncio
import os
import sys

# Ensure the project root is on sys.path so `agent.*` imports work
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from mcp.server import Server
from mcp.server.stdio import stdio_server
from mcp import types

from agent.langgraph_agent import run_agent

# ── MCP Server setup ──────────────────────────────────────────────────────────

server = Server("langgraph-agent")


@server.list_tools()
async def list_tools() -> list[types.Tool]:
    """Advertise the run_agent tool to MCP clients."""
    return [
        types.Tool(
            name="run_agent",
            description=(
                "Run the LangGraph AI agent with a natural-language query. "
                "The agent has access to a REST API tool and is powered by Claude claude-opus-4-6. "
                "Returns the agent's final text response."
            ),
            inputSchema={
                "type": "object",
                "properties": {
                    "query": {
                        "type": "string",
                        "description": "The question or instruction to send to the agent.",
                    },
                    "bearer_token": {
                        "type": "string",
                        "description": (
                            "Optional Bearer token forwarded to any REST API calls "
                            "the agent makes during execution."
                        ),
                    },
                },
                "required": ["query"],
            },
        )
    ]


@server.call_tool()
async def call_tool(name: str, arguments: dict) -> list[types.TextContent]:
    """Handle tool invocations from MCP clients."""
    if name != "run_agent":
        raise ValueError(f"Unknown tool: {name!r}")

    query: str = arguments.get("query", "")
    bearer_token: str | None = arguments.get("bearer_token")

    if not query:
        raise ValueError("'query' is required and must be a non-empty string")

    response = await run_agent(query=query, bearer_token=bearer_token)

    return [types.TextContent(type="text", text=response)]


# ── Entry point ───────────────────────────────────────────────────────────────

async def main() -> None:
    async with stdio_server() as (read_stream, write_stream):
        await server.run(
            read_stream,
            write_stream,
            server.create_initialization_options(),
        )


if __name__ == "__main__":
    asyncio.run(main())
