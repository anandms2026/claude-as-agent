"""
langgraph_agent.py — LangGraph agent powered by Claude claude-opus-4-6.

Architecture
------------
The agent uses a LangGraph StateGraph with two nodes:

  call_model  →  (tool calls present?)  →  execute_tools  →  call_model  → ...
                         ↓ (no tool calls)
                        END

The agent has a single registered tool: RestApiTool (from agent/tools/rest_api_tool.py).

Public API
----------
  create_agent() -> CompiledGraph
      Build and compile the StateGraph. Call once at startup.

  run_agent(query: str, bearer_token: str | None = None) -> str
      Run the agent to completion and return the final text response.
"""

from __future__ import annotations

import os
from typing import Annotated, Any, TypedDict

import anthropic
from langgraph.graph import END, StateGraph
from langgraph.graph.message import add_messages

from agent.tools.rest_api_tool import call_rest_api

# ── Type definitions ──────────────────────────────────────────────────────────

class AgentState(TypedDict):
    messages: Annotated[list[dict[str, Any]], add_messages]
    bearer_token: str | None


# ── Tool registry ─────────────────────────────────────────────────────────────

TOOL_DEFINITIONS: list[dict[str, Any]] = [
    {
        "name": "rest_api",
        "description": (
            "Make an HTTP request to an external REST API endpoint. "
            "Use this to fetch data, submit forms, or call any web service."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "url": {
                    "type": "string",
                    "description": "The full URL of the API endpoint to call.",
                },
                "method": {
                    "type": "string",
                    "enum": ["GET", "POST", "PUT", "PATCH", "DELETE"],
                    "description": "HTTP method (default: GET).",
                },
                "headers": {
                    "type": "object",
                    "description": "Optional additional HTTP headers as key-value pairs.",
                    "additionalProperties": {"type": "string"},
                },
                "body": {
                    "type": "object",
                    "description": "Request body for POST/PUT/PATCH requests.",
                },
                "bearer_token": {
                    "type": "string",
                    "description": "If provided, sets the Authorization: Bearer header.",
                },
            },
            "required": ["url"],
        },
    }
]


# ── Node: call the model ──────────────────────────────────────────────────────

async def call_model(state: AgentState) -> AgentState:
    client = anthropic.AsyncAnthropic(api_key=os.environ["ANTHROPIC_API_KEY"])

    response = await client.messages.create(
        model="claude-opus-4-6",
        max_tokens=4096,
        system=(
            "You are a helpful AI assistant with access to a REST API tool. "
            "Use the tool when you need to fetch live data or interact with external services. "
            "Always explain what you're doing and why before making tool calls."
        ),
        tools=TOOL_DEFINITIONS,
        messages=state["messages"],
    )

    # Convert Anthropic response to a message dict
    assistant_message: dict[str, Any] = {
        "role": "assistant",
        "content": response.content,
    }

    return {"messages": [assistant_message], "bearer_token": state.get("bearer_token")}


# ── Node: execute tool calls ──────────────────────────────────────────────────

async def execute_tools(state: AgentState) -> AgentState:
    last_message = state["messages"][-1]
    tool_results: list[dict[str, Any]] = []

    for block in last_message.get("content", []):
        # block may be an Anthropic SDK object or a dict
        block_type = block.type if hasattr(block, "type") else block.get("type")
        if block_type != "tool_use":
            continue

        tool_id = block.id if hasattr(block, "id") else block["id"]
        tool_name = block.name if hasattr(block, "name") else block["name"]
        tool_input = block.input if hasattr(block, "input") else block["input"]

        if tool_name == "rest_api":
            try:
                result = await call_rest_api(
                    url=tool_input["url"],
                    method=tool_input.get("method", "GET"),
                    headers=tool_input.get("headers"),
                    body=tool_input.get("body"),
                    bearer_token=tool_input.get("bearer_token") or state.get("bearer_token"),
                )
                tool_results.append({
                    "type": "tool_result",
                    "tool_use_id": tool_id,
                    "content": str(result),
                })
            except Exception as exc:
                tool_results.append({
                    "type": "tool_result",
                    "tool_use_id": tool_id,
                    "is_error": True,
                    "content": f"Tool error: {exc}",
                })

    user_tool_result_message: dict[str, Any] = {
        "role": "user",
        "content": tool_results,
    }

    return {"messages": [user_tool_result_message], "bearer_token": state.get("bearer_token")}


# ── Routing logic ─────────────────────────────────────────────────────────────

def should_continue(state: AgentState) -> str:
    """Return 'execute_tools' if the last message has tool calls, else 'end'."""
    last_message = state["messages"][-1]
    content = last_message.get("content", [])

    if isinstance(content, list):
        for block in content:
            block_type = block.type if hasattr(block, "type") else block.get("type", "")
            if block_type == "tool_use":
                return "execute_tools"

    return END


# ── Graph construction ────────────────────────────────────────────────────────

def create_agent():
    """Build and compile the LangGraph StateGraph."""
    graph = StateGraph(AgentState)

    graph.add_node("call_model", call_model)
    graph.add_node("execute_tools", execute_tools)

    graph.set_entry_point("call_model")

    graph.add_conditional_edges(
        "call_model",
        should_continue,
        {"execute_tools": "execute_tools", END: END},
    )
    graph.add_edge("execute_tools", "call_model")

    return graph.compile()


# ── Public run helper ─────────────────────────────────────────────────────────

_agent = None


async def run_agent(query: str, bearer_token: str | None = None) -> str:
    """
    Run the LangGraph agent with the given query and return the final text response.

    Parameters
    ----------
    query : str
        The user's question or instruction.
    bearer_token : str | None
        Optional Bearer token forwarded to any REST API tool calls.

    Returns
    -------
    str
        The agent's final text response.
    """
    global _agent
    if _agent is None:
        _agent = create_agent()

    initial_state: AgentState = {
        "messages": [{"role": "user", "content": query}],
        "bearer_token": bearer_token,
    }

    final_state = await _agent.ainvoke(initial_state)

    # Extract the last assistant text response
    for message in reversed(final_state["messages"]):
        if message.get("role") == "assistant":
            content = message.get("content", "")
            if isinstance(content, str):
                return content
            if isinstance(content, list):
                parts = []
                for block in content:
                    block_type = block.type if hasattr(block, "type") else block.get("type", "")
                    if block_type == "text":
                        text = block.text if hasattr(block, "text") else block.get("text", "")
                        parts.append(text)
                if parts:
                    return "\n".join(parts)

    return "(No response generated)"


# ── CLI entry point ───────────────────────────────────────────────────────────

if __name__ == "__main__":
    import asyncio
    import sys

    query = " ".join(sys.argv[1:]) if len(sys.argv) > 1 else "What is the current UTC time?"
    result = asyncio.run(run_agent(query))
    print(result)
