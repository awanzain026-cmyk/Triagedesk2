import pytest
from agents.resolution_agent import ResolutionAgent


@pytest.mark.asyncio
async def test_resolution_refund(mock_llm, auto_mock_tools):
    mock_llm({
        "success": True,
        "action_taken": "refund_issued",
        "details": {"refund_id": "REF-123456", "tracking": ""},
    })
    agent = ResolutionAgent()
    result = await agent.process("Process refund for approved return")
    assert result.success is True
    assert result.action_taken == "refund_issued"
    assert result.details["refund_id"] == "REF-123456"


@pytest.mark.asyncio
async def test_resolution_replacement(mock_llm, auto_mock_tools):
    mock_llm({
        "success": True,
        "action_taken": "replacement_ordered",
        "details": {"refund_id": "", "replacement_order_id": "ORD-REPL-789"},
    })
    agent = ResolutionAgent()
    result = await agent.process("Replace defective item")
    assert result.success is True
    assert result.action_taken == "replacement_ordered"


@pytest.mark.asyncio
async def test_resolution_failure(mock_llm, auto_mock_tools):
    mock_llm({
        "success": False,
        "action_taken": "none",
        "details": {},
    })
    agent = ResolutionAgent()
    result = await agent.process("Process refund over $500")
    assert result.success is False
