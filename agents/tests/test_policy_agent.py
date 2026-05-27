import pytest
from agents.policy_agent import PolicyAgent


@pytest.mark.asyncio
async def test_policy_eligible(mock_llm, auto_mock_tools):
    mock_llm({
        "eligible": True,
        "reason": "Item is within 30-day return window",
        "fraud_risk": "low",
        "refund_amount": "$299.99",
        "escalate": False,
    })
    agent = PolicyAgent()
    result = await agent.process("Return request for order ORD-123")
    assert result.eligible is True
    assert result.fraud_risk == "low"
    assert result.escalate is False


@pytest.mark.asyncio
async def test_policy_ineligible(mock_llm, auto_mock_tools):
    mock_llm({
        "eligible": False,
        "reason": "Item is past 30-day return window",
        "fraud_risk": "low",
        "refund_amount": "$0",
        "escalate": False,
    })
    agent = PolicyAgent()
    result = await agent.process("Return request for old order")
    assert result.eligible is False
    assert result.refund_amount == "$0"


@pytest.mark.asyncio
async def test_policy_high_fraud_escalates(mock_llm, auto_mock_tools):
    mock_llm({
        "eligible": False,
        "reason": "Fraud risk is high, account flagged",
        "fraud_risk": "high",
        "refund_amount": "$0",
        "escalate": True,
    })
    agent = PolicyAgent()
    result = await agent.process("Return request with fraud flags")
    assert result.eligible is False
    assert result.fraud_risk == "high"
    assert result.escalate is True
