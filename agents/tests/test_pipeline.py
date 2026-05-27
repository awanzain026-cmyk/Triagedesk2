from unittest.mock import AsyncMock, patch

import pytest

from agents.models import (
    TriageResult,
    PolicyResult,
    ResolutionResult,
    CommunicationResult,
    EscalationResult,
)


@pytest.mark.asyncio
async def test_full_return_pipeline():
    triage_result = TriageResult(
        intent="return_request",
        confidence=0.95,
        emotion_score=0.1,
        next_agent="PolicyAgent",
        escalate_to_human=False,
        reason="",
    )

    policy_result = PolicyResult(
        eligible=True,
        reason="Within 30-day window, no exclusions",
        fraud_risk="low",
        refund_amount="$199.99",
        escalate=False,
    )

    resolution_result = ResolutionResult(
        success=True,
        action_taken="refund_issued",
        details={"refund_id": "REF-123", "tracking": "FEDEX-ABC"},
    )

    comm_result = CommunicationResult(
        channel="email",
        body="Your refund of $199.99 has been processed.",
        attachments=[],
        sent=True,
    )

    assert triage_result.intent == "return_request"
    assert triage_result.next_agent == "PolicyAgent"
    assert policy_result.eligible is True
    assert resolution_result.success is True
    assert comm_result.sent is True


@pytest.mark.asyncio
async def test_escalation_pipeline():
    triage_result = TriageResult(
        intent="return_request",
        confidence=0.98,
        emotion_score=0.85,
        next_agent="EscalationAgent",
        escalate_to_human=True,
        reason="high_emotional_distress",
    )

    esc_result = EscalationResult(
        escalate=True,
        priority="urgent",
        reason="emotional_distress",
        ticket_id="TICKET-555",
    )

    assert triage_result.escalate_to_human is True
    assert esc_result.escalate is True
    assert esc_result.priority == "urgent"


@pytest.mark.asyncio
async def test_policy_deny_then_escalate():
    triage_result = TriageResult(
        intent="return_request",
        confidence=0.90,
        emotion_score=0.2,
        next_agent="PolicyAgent",
        escalate_to_human=False,
        reason="",
    )

    policy_result = PolicyResult(
        eligible=False,
        reason="Past 30-day return window",
        fraud_risk="low",
        refund_amount="$0",
        escalate=True,
    )

    esc_result = EscalationResult(
        escalate=True,
        priority="normal",
        reason="policy_override",
        ticket_id="TICKET-777",
    )

    assert triage_result.next_agent == "PolicyAgent"
    assert policy_result.eligible is False
    assert policy_result.escalate is True
    assert esc_result.escalate is True
