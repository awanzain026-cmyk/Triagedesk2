import pytest
from agents.escalation_agent import EscalationAgent


@pytest.mark.asyncio
async def test_escalation_urgent(mock_llm, auto_mock_tools):
    mock_llm({
        "escalate": True,
        "priority": "urgent",
        "reason": "legal_threat",
        "ticket_id": "TICKET-999999",
    })
    agent = EscalationAgent()
    result = await agent.process("Customer threatening lawsuit")
    assert result.escalate is True
    assert result.priority == "urgent"
    assert result.ticket_id.startswith("TICKET-")


@pytest.mark.asyncio
async def test_escalation_high_value(mock_llm, auto_mock_tools):
    mock_llm({
        "escalate": True,
        "priority": "high",
        "reason": "high_value",
        "ticket_id": "TICKET-888888",
    })
    agent = EscalationAgent()
    result = await agent.process("Order value over $2,000")
    assert result.escalate is True
    assert result.priority == "high"
