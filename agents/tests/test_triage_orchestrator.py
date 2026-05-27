from unittest.mock import AsyncMock

import pytest

from agents.triage_orchestrator import TriageOrchestrator
from agents.models import SentimentResult


@pytest.mark.asyncio
async def test_triage_return_request(mock_llm, auto_mock_tools):
    mock_llm({
        "intent": "return_request",
        "confidence": 0.95,
        "emotion_score": 0.1,
        "next_agent": "PolicyAgent",
        "escalate_to_human": False,
        "reason": "",
    })
    agent = TriageOrchestrator()
    agent.sentiment_monitor.analyze = AsyncMock(
        return_value=SentimentResult(sentiment_score=0.1, override=False, override_reason="")
    )
    result = await agent.process("I want to return my laptop")
    assert result.intent == "return_request"
    assert result.next_agent == "PolicyAgent"
    assert result.escalate_to_human is False


@pytest.mark.asyncio
async def test_triage_escalates_on_emotional_distress(auto_mock_tools):
    agent = TriageOrchestrator()
    agent.sentiment_monitor.analyze = AsyncMock(
        return_value=SentimentResult(sentiment_score=0.85, override=True, override_reason="Very angry")
    )
    result = await agent.process("I am FURIOUS!")
    assert result.escalate_to_human is True
    assert result.next_agent == "EscalationAgent"
    assert result.emotion_score == 0.85


@pytest.mark.asyncio
async def test_triage_system_prompt():
    agent = TriageOrchestrator()
    prompt = agent._build_system_prompt()
    assert "return_request" in prompt
    assert "PolicyAgent" in prompt
    assert "escalate_to_human" in prompt
