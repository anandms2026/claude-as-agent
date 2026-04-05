"""
rest_api_tool.py — Tool for making HTTP requests to external REST APIs.

Parameters
----------
url : str
    The API endpoint to call (required).
method : str
    HTTP method: GET, POST, PUT, PATCH, DELETE (default: "GET").
headers : dict[str, str] | None
    Additional request headers (optional).
body : dict | None
    Request body for POST/PUT/PATCH (optional, serialized as JSON).
bearer_token : str | None
    If provided, adds an `Authorization: Bearer <token>` header (optional).

Returns
-------
dict with keys:
    status_code : int
    headers : dict[str, str]
    body : str | dict   (parsed JSON when Content-Type is application/json, else raw text)
"""

from __future__ import annotations

import json
from typing import Any

import httpx


ALLOWED_METHODS = {"GET", "POST", "PUT", "PATCH", "DELETE"}
DEFAULT_TIMEOUT = 30.0  # seconds


async def call_rest_api(
    url: str,
    method: str = "GET",
    headers: dict[str, str] | None = None,
    body: dict[str, Any] | None = None,
    bearer_token: str | None = None,
) -> dict[str, Any]:
    """
    Make an async HTTP request and return a structured response dict.

    Raises
    ------
    ValueError
        If method is not in ALLOWED_METHODS or url is empty.
    httpx.HTTPError
        On network-level failures (re-raised with context).
    """
    if not url:
        raise ValueError("url must be a non-empty string")

    method = method.upper()
    if method not in ALLOWED_METHODS:
        raise ValueError(f"method must be one of {ALLOWED_METHODS}, got {method!r}")

    # Build headers
    merged_headers: dict[str, str] = {
        "Accept": "application/json",
        "Content-Type": "application/json",
    }
    if headers:
        merged_headers.update(headers)
    if bearer_token:
        merged_headers["Authorization"] = f"Bearer {bearer_token}"

    async with httpx.AsyncClient(timeout=DEFAULT_TIMEOUT) as client:
        request_kwargs: dict[str, Any] = {
            "method": method,
            "url": url,
            "headers": merged_headers,
        }
        if body is not None and method in {"POST", "PUT", "PATCH"}:
            request_kwargs["json"] = body

        response = await client.request(**request_kwargs)

    # Parse response body
    content_type = response.headers.get("content-type", "")
    if "application/json" in content_type:
        try:
            parsed_body: str | dict[str, Any] = response.json()
        except json.JSONDecodeError:
            parsed_body = response.text
    else:
        parsed_body = response.text

    return {
        "status_code": response.status_code,
        "headers": dict(response.headers),
        "body": parsed_body,
    }


# ── LangChain / LangGraph tool wrapper ───────────────────────────────────────

try:
    from langchain_core.tools import tool as lc_tool

    @lc_tool
    async def rest_api_tool(
        url: str,
        method: str = "GET",
        headers: dict[str, str] | None = None,
        body: dict[str, Any] | None = None,
        bearer_token: str | None = None,
    ) -> dict[str, Any]:
        """Make an HTTP request to a REST API endpoint and return the response."""
        return await call_rest_api(
            url=url,
            method=method,
            headers=headers,
            body=body,
            bearer_token=bearer_token,
        )

except ImportError:
    # langchain_core not installed — tool is still usable via call_rest_api() directly.
    rest_api_tool = None  # type: ignore[assignment]
