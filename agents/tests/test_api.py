from contextlib import ExitStack

import pytest
from unittest.mock import AsyncMock, patch

from httpx import AsyncClient, ASGITransport

from main import app
from agents.models import (
    TriageResult,
    PolicyResult,
    ResolutionResult,
    CommunicationResult,
)


@pytest.fixture
def client():
    transport = ASGITransport(app=app)
    client = AsyncClient(transport=transport, base_url="http://test")
    yield client


@pytest.mark.asyncio
async def test_health_check(client):
    resp = await client.get("/")
    assert resp.status_code == 200
    data = resp.json()
    assert data["service"] == "TriageDesk Orchestrator"
    assert len(data["agents"]) == 6


@pytest.mark.asyncio
async def test_list_agents(client):
    resp = await client.get("/agents")
    assert resp.status_code == 200
    data = resp.json()
    assert "triage" in data["agents"]
    assert "policy" in data["agents"]


@pytest.mark.asyncio
async def test_process_single_agent(client):
    mock_triage = {
        "intent": "return_request",
        "confidence": 0.95,
        "emotion_score": 0.1,
        "next_agent": "PolicyAgent",
        "escalate_to_human": False,
        "reason": "",
    }
    with patch(
        "agents.triage_orchestrator.TriageOrchestrator.process",
        AsyncMock(return_value=TriageResult(**mock_triage)),
    ):
        resp = await client.post(
            "/agents/triage/process",
            json={
                "message": "I want to return my laptop",
                "context": {"customer_id": "CUST-001"},
            },
        )
        assert resp.status_code == 200
        data = resp.json()
        assert data["intent"] == "return_request"


@pytest.mark.asyncio
async def test_process_unknown_agent(client):
    resp = await client.post(
        "/agents/unknown_agent/process",
        json={"message": "hello"},
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_orchestrate_return_flow(client):
    mock_triage_result = {
        "intent": "return_request",
        "confidence": 0.95,
        "emotion_score": 0.1,
        "next_agent": "PolicyAgent",
        "escalate_to_human": False,
        "reason": "",
    }
    mock_policy_result = {
        "eligible": True,
        "reason": "Within return window",
        "fraud_risk": "low",
        "refund_amount": "$199.99",
        "escalate": False,
    }
    mock_resolution_result = {
        "success": True,
        "action_taken": "refund_issued",
        "details": {"refund_id": "REF-123"},
    }
    mock_comm_result = {
        "channel": "email",
        "body": "Your refund is processed",
        "attachments": [],
        "sent": True,
    }

    patches = [
        patch(
            "agents.triage_orchestrator.TriageOrchestrator.process",
            AsyncMock(return_value=TriageResult(**mock_triage_result)),
        ),
        patch(
            "agents.policy_agent.PolicyAgent.process",
            AsyncMock(return_value=PolicyResult(**mock_policy_result)),
        ),
        patch(
            "agents.resolution_agent.ResolutionAgent.process",
            AsyncMock(return_value=ResolutionResult(**mock_resolution_result)),
        ),
        patch(
            "agents.communication_agent.CommunicationAgent.process",
            AsyncMock(return_value=CommunicationResult(**mock_comm_result)),
        ),
    ]
    with ExitStack() as stack:
        for p in patches:
            stack.enter_context(p)
        resp = await client.post(
            "/orchestrate",
            json={
                "message": "I want to return my order",
                "context": {"customer_id": "CUST-001", "order_id": "ORD-123"},
            },
        )
        assert resp.status_code == 200
        data = resp.json()
        assert "pipeline" in data
        assert data["triage"]["intent"] == "return_request"
