"""
TriageDesk Agents — Python Client SDK

Usage:
    client = TriageDeskClient("http://localhost:8000")

    # Single agent
    result = await client.process("triage", "I want to return my laptop")

    # Full pipeline
    result = await client.orchestrate("I want to return my laptop", customer_id="CUST-001")

See README.md for full integration guide.
"""

import json
from typing import Any, Dict, Optional

import httpx


class TriageDeskClient:
    def __init__(self, base_url: str = "http://localhost:8000"):
        self.base_url = base_url.rstrip("/")
        self.http = httpx.AsyncClient(timeout=30)

    async def close(self):
        await self.http.aclose()

    async def health(self) -> Dict[str, Any]:
        resp = await self.http.get(f"{self.base_url}/health")
        resp.raise_for_status()
        return resp.json()

    async def list_agents(self) -> Dict[str, Any]:
        resp = await self.http.get(f"{self.base_url}/agents")
        resp.raise_for_status()
        return resp.json()

    async def process(
        self,
        agent_name: str,
        message: str,
        customer_id: str = "",
        order_id: str = "",
        session_id: str = "",
        metadata: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        payload = {
            "message": message,
            "context": {
                "customer_id": customer_id,
                "order_id": order_id,
                "session_id": session_id,
                "metadata": metadata or {},
            },
        }
        resp = await self.http.post(
            f"{self.base_url}/orchestrate",
            json=payload,
        )
        resp.raise_for_status()
        return resp.json()

    async def orchestrate(
        self,
        message: str,
        customer_id: str = "",
        order_id: str = "",
        session_id: str = "",
        metadata: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        payload = {
            "message": message,
            "context": {
                "customer_id": customer_id,
                "order_id": order_id,
                "session_id": session_id,
                "metadata": metadata or {},
            },
        }
        resp = await self.http.post(
            f"{self.base_url}/orchestrate",
            json=payload,
        )
        resp.raise_for_status()
        return resp.json()


def example_http_requests(base_url: str = "http://localhost:8000"):
    """
    Example curl commands for frontend team:

    # List all agents
    curl http://localhost:8000/agents

    # Health check
    curl http://localhost:8000/health

    # Full orchestration pipeline
    curl -X POST http://localhost:8000/orchestrate \\
      -H "Content-Type: application/json" \\
      -d '{"message": "I want to return my laptop", "context": {"customer_id": "CUST-001", "order_id": "ORD-123"}}'
    """
    pass
