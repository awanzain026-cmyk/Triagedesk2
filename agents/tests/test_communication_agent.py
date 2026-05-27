import pytest
from agents.communication_agent import CommunicationAgent


@pytest.mark.asyncio
async def test_communication_email(mock_llm, auto_mock_tools):
    mock_llm({
        "channel": "email",
        "body": "Your refund of $299.99 has been processed. Reference: REF-123456",
        "attachments": [],
        "sent": True,
    })
    agent = CommunicationAgent()
    result = await agent.process("Send refund confirmation email")
    assert result.channel == "email"
    assert "refund" in result.body.lower()
    assert result.sent is True


@pytest.mark.asyncio
async def test_communication_sms(mock_llm, auto_mock_tools):
    mock_llm({
        "channel": "sms",
        "body": "Your return label is ready. Track: FEDEX123",
        "attachments": ["https://labels.example.com/123"],
        "sent": True,
    })
    agent = CommunicationAgent()
    result = await agent.process("Send return label via SMS")
    assert result.channel == "sms"
    assert len(result.attachments) > 0
    assert result.sent is True
