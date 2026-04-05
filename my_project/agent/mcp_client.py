"""
mcp_client.py — Demonstrates connecting to mcp_server.py and calling run_agent.

Steps demonstrated
------------------
  1. Start agent/mcp_server.py as a subprocess (stdio transport)
  2. Initialize the MCP session and list available tools
  3. Call run_agent with a sample query
  4. Print the result

Usage
-----
  python agent/mcp_client.py [optional query string]
"""

from __future__ import annotations

import asyncio
import os
import sys
from pathlib import Path

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

# ── Configuration ─────────────────────────────────────────────────────────────

PROJECT_ROOT = Path(__file__).parent.parent
SERVER_SCRIPT = PROJECT_ROOT / "agent" / "mcp_server.py"

DEFAULT_QUERY = (
    "Fetch the current price of Bitcoin in USD from the public CoinGecko API "
    "(https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd) "
    "and summarise the result."
)


# ── Main client logic ─────────────────────────────────────────────────────────

async def main(query: str) -> None:
    server_params = StdioServerParameters(
        command=sys.executable,
        args=[str(SERVER_SCRIPT)],
        env={
            **os.environ,
            "ANTHROPIC_API_KEY": os.environ.get("ANTHROPIC_API_KEY", ""),
        },
    )

    print(f"[mcp_client] Starting MCP server: {SERVER_SCRIPT}")
    print(f"[mcp_client] Query: {query}\n")

    async with stdio_client(server_params) as (read, write):
        async with ClientSession(read, write) as session:
            # Step 1: Initialize
            await session.initialize()
            print("[mcp_client] Session initialized.")

            # Step 2: List available tools
            tools_response = await session.list_tools()
            tool_names = [t.name for t in tools_response.tools]
            print(f"[mcp_client] Available tools: {tool_names}\n")

            # Step 3: Call run_agent
            print("[mcp_client] Calling run_agent...")
            result = await session.call_tool(
                "run_agent",
                arguments={"query": query},
            )

            # Step 4: Print result
            print("\n" + "=" * 60)
            print("AGENT RESPONSE")
            print("=" * 60)
            for content_block in result.content:
                if hasattr(content_block, "text"):
                    print(content_block.text)
            print("=" * 60)


if __name__ == "__main__":
    query = " ".join(sys.argv[1:]).strip() if len(sys.argv) > 1 else DEFAULT_QUERY
    asyncio.run(main(query))
