import json
import sys
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

sys.path.insert(0, ".")

pytest_plugins = ("pytest_asyncio",)


def mock_openai_response(content: dict):
    mock_message = MagicMock()
    mock_message.content = json.dumps(content)
    mock_choice = MagicMock()
    mock_choice.message = mock_message
    mock_completion = MagicMock()
    mock_completion.choices = [mock_choice]
    return mock_completion


@pytest.fixture
def mock_llm():
    """Fixture that patches AsyncOpenAI to return controlled responses."""

    def _patch(response_data: dict):
        patcher = patch("agents.base_agent.AsyncOpenAI")
        mock_client_class = patcher.start()
        mock_client = AsyncMock()
        mock_client_class.return_value = mock_client
        mock_client.chat.completions.create = AsyncMock(
            return_value=mock_openai_response(response_data)
        )
        return mock_client

    yield _patch
    patch.stopall()


@pytest.fixture
def auto_mock_tools():
    with patch("agents.tools.httpx.AsyncClient") as mock:
        mock_client = AsyncMock()
        mock_response = AsyncMock()
        mock_response.json = AsyncMock(return_value={})
        mock_response.raise_for_status = MagicMock()
        mock_client.get = AsyncMock(return_value=mock_response)
        mock_client.post = AsyncMock(return_value=mock_response)
        mock.return_value.__aenter__ = AsyncMock(return_value=mock_client)
        mock.return_value.__aexit__ = AsyncMock()
        yield


@pytest.fixture
def sample_context():
    return {
        "customer_id": "CUST-001",
        "order_id": "ORD-12345",
        "session_id": "SES-abc",
    }
