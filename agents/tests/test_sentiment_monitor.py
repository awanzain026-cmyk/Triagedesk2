import pytest
from agents.sentiment_monitor import SentimentMonitor


@pytest.mark.asyncio
async def test_sentiment_low_distress(mock_llm, auto_mock_tools):
    mock_llm({
        "sentiment_score": 0.2,
        "override": False,
        "override_reason": "",
    })
    agent = SentimentMonitor()
    result = await agent.analyze("I would like to check my order status")
    assert result.sentiment_score == 0.2
    assert result.override is False


@pytest.mark.asyncio
async def test_sentiment_high_distress(mock_llm, auto_mock_tools):
    mock_llm({
        "sentiment_score": 0.85,
        "override": True,
        "override_reason": "Customer is very angry",
    })
    agent = SentimentMonitor()
    result = await agent.analyze("I AM FURIOUS! THIS IS UNACCEPTABLE!!")
    assert result.sentiment_score > 0.7
    assert result.override is True


@pytest.mark.asyncio
async def test_sentiment_system_prompt():
    agent = SentimentMonitor()
    prompt = agent._build_system_prompt()
    assert "sentiment_score" in prompt
    assert "override" in prompt
