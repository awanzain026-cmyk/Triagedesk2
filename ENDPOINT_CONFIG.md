# Custom AI Endpoint Configuration Guide

## Overview

All agents and implementations use the custom AI endpoint: **`https://sodeom.com/apis/ai`**

This guide explains how to configure each platform to use this endpoint.

---

## 1. Environment Setup

### .env File Configuration
```bash
# .env
AI_ENDPOINT=https://sodeom.com/apis/ai
AI_API_KEY=your-api-key-here
REDIS_URL=redis://localhost:6379
DATADOG_API_KEY=your-datadog-key
```

### Load Environment Variables
```python
from dotenv import load_dotenv
import os

load_dotenv()

AI_ENDPOINT = os.getenv("AI_ENDPOINT", "https://sodeom.com/apis/ai")
AI_API_KEY = os.getenv("AI_API_KEY")
```

---

## 2. Claude Implementation (claude.md)

### Python Client Configuration
```python
from openai import OpenAI

client = OpenAI(
    api_key=os.getenv("AI_API_KEY"),
    base_url="https://sodeom.com/apis/ai"
)

# Use with Claude models
response = client.chat.completions.create(
    model="claude-3-5-sonnet",
    messages=[
        {"role": "user", "content": "Classify this customer message"}
    ],
    max_tokens=1024
)
```

### Agent Factory Pattern
```python
class AgentFactory:
    def __init__(self, api_key: str, endpoint: str = "https://sodeom.com/apis/ai"):
        self.api_key = api_key
        self.endpoint = endpoint
        self.client = OpenAI(api_key=api_key, base_url=endpoint)
    
    def create_triage_agent(self) -> TriageOrchestrator:
        """Create triage agent with custom endpoint"""
        return TriageOrchestrator(
            client=self.client,
            model="claude-3-5-sonnet"
        )
    
    def create_policy_agent(self) -> PolicyAgent:
        """Create policy agent with custom endpoint"""
        return PolicyAgent(
            client=self.client,
            model="claude-3-5-sonnet"
        )
```

---

## 3. Gemini Implementation (gemini.md)

### Python Client Configuration
```python
import anthropic

client = anthropic.Anthropic(
    api_key=os.getenv("AI_API_KEY"),
    base_url="https://sodeom.com/apis/ai"
)

# Use with Gemini models
response = client.messages.create(
    model="gemini-2.0-flash",
    max_tokens=1024,
    messages=[
        {"role": "user", "content": "Classify intent..."}
    ]
)
```

### Function Calling with Gemini
```python
async def process_with_functions(message: str):
    """Process message with function calling enabled"""
    response = await client.messages.create(
        model="gemini-2.0-flash",
        max_tokens=4096,
        tools=[
            {
                "name": "get_customer_profile",
                "description": "Fetch customer profile",
                "input_schema": {
                    "type": "object",
                    "properties": {
                        "customer_id": {"type": "string"}
                    },
                    "required": ["customer_id"]
                }
            }
        ],
        messages=[
            {"role": "user", "content": message}
        ]
    )
    return response
```

---

## 4. OpenCode Implementation (opencode.md)

### opencode.jsonc Configuration
```jsonc
{
  "apiEndpoint": "https://sodeom.com/apis/ai",
  "agents": {
    "TriageOrchestrator": {
      "model": "gpt-4o",
      "apiEndpoint": "https://sodeom.com/apis/ai",
      "instructions": "file://./agents/triage_prompt.md"
    },
    "PolicyAgent": {
      "model": "gpt-4o-mini",
      "apiEndpoint": "https://sodeom.com/apis/ai",
      "instructions": "file://./agents/policy_prompt.md"
    }
  }
}
```

### Environment Variable Override
```bash
# Override endpoint at runtime
export OPENCODE_AI_ENDPOINT=https://sodeom.com/apis/ai
export OPENCODE_API_KEY=your-api-key

# Start OpenCode
opencode serve
```

### CLI Usage
```bash
# Configure endpoint
opencode config set ai.endpoint https://sodeom.com/apis/ai
opencode config set ai.api_key your-api-key

# Run agent
opencode /triage "Customer message here"
```

---

## 5. GitHub Copilot Implementation (copilot.md)

### Agent Base Class with Endpoint Support
```python
import os
from openai import OpenAI

class BaseAgent:
    def __init__(self, name: str, model: str, api_endpoint: str = None):
        self.name = name
        self.model = model
        self.api_endpoint = api_endpoint or os.getenv(
            "AI_ENDPOINT", 
            "https://sodeom.com/apis/ai"
        )
        self.client = OpenAI(
            api_key=os.getenv("AI_API_KEY"),
            base_url=self.api_endpoint
        )
    
    async def process(self, message: str, context: dict = None) -> dict:
        """Process message through agent"""
        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "user", "content": message}
            ],
            temperature=0.7
        )
        return {"response": response.choices[0].message.content}

class TriageOrchestrator(BaseAgent):
    def __init__(self, api_endpoint: str = None):
        super().__init__(
            name="TriageOrchestrator",
            model="gpt-4o",
            api_endpoint=api_endpoint
        )
```

---

## 6. API Endpoint Specification

### Request Format
```bash
POST https://sodeom.com/apis/ai/v1/chat/completions
Content-Type: application/json
Authorization: Bearer YOUR_API_KEY

{
  "model": "gpt-4o",
  "messages": [
    {
      "role": "user",
      "content": "Classify this customer message..."
    }
  ],
  "max_tokens": 1024,
  "temperature": 0.7
}
```

### Response Format
```json
{
  "id": "chatcmpl-xxxxx",
  "object": "chat.completion",
  "created": 1234567890,
  "model": "gpt-4o",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "..."
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 100,
    "completion_tokens": 50,
    "total_tokens": 150
  }
}
```

### Supported Models
- `gpt-4o` (for Triage, Escalation, high-reasoning tasks)
- `gpt-4o-mini` (for Policy, Resolution, Communication agents)
- `claude-3-5-sonnet` (Claude implementation)
- `gemini-2.0-flash` (Gemini implementation)

---

## 7. Error Handling & Retry Logic

### Robust Client Setup
```python
import os
from openai import OpenAI
from tenacity import retry, stop_after_attempt, wait_exponential

@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=10)
)
def create_client():
    """Create client with retry logic"""
    return OpenAI(
        api_key=os.getenv("AI_API_KEY"),
        base_url="https://sodeom.com/apis/ai"
    )

class RobustAgent:
    def __init__(self, name: str, model: str):
        self.name = name
        self.model = model
        self.client = create_client()
    
    async def process(self, message: str) -> dict:
        """Process with error handling"""
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": message}],
                timeout=30
            )
            return {"success": True, "data": response}
        except Exception as e:
            logger.error(f"Agent {self.name} failed: {e}")
            return {"success": False, "error": str(e)}
```

---

## 8. Performance Optimization

### Connection Pooling
```python
from openai import OpenAI
import httpx

# Create a custom transport with connection pooling
http_client = httpx.AsyncClient(
    limits=httpx.Limits(
        max_keepalive_connections=10,
        max_connections=20
    ),
    timeout=30.0
)

client = OpenAI(
    api_key=os.getenv("AI_API_KEY"),
    base_url="https://sodeom.com/apis/ai",
    http_client=http_client
)
```

### Batch Processing
```python
async def batch_process_messages(messages: list[str]) -> list[dict]:
    """Process multiple messages concurrently"""
    tasks = [
        client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": msg}]
        )
        for msg in messages
    ]
    return await asyncio.gather(*tasks)
```

---

## 9. Monitoring & Logging

### Request Logging
```python
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class MonitoredAgent:
    def __init__(self, name: str, model: str):
        self.name = name
        self.model = model
        self.client = OpenAI(
            api_key=os.getenv("AI_API_KEY"),
            base_url="https://sodeom.com/apis/ai"
        )
    
    async def process(self, message: str) -> dict:
        """Process with monitoring"""
        logger.info(f"[{self.name}] Processing: {message[:50]}...")
        
        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": message}]
        )
        
        logger.info(
            f"[{self.name}] Tokens used: "
            f"prompt={response.usage.prompt_tokens}, "
            f"completion={response.usage.completion_tokens}"
        )
        
        return {"response": response.choices[0].message.content}
```

### Datadog Integration
```python
from datadog import initialize, api
import logging

# Initialize Datadog
options = {
    'api_key': os.getenv("DATADOG_API_KEY"),
    'app_key': os.getenv("DATADOG_APP_KEY")
}
initialize(**options)

class DatadogMonitoredAgent:
    def __init__(self, name: str, model: str):
        self.name = name
        self.model = model
        self.client = OpenAI(
            api_key=os.getenv("AI_API_KEY"),
            base_url="https://sodeom.com/apis/ai"
        )
    
    async def process(self, message: str) -> dict:
        """Process with Datadog monitoring"""
        from statsd import StatsClient
        
        statsd = StatsClient()
        
        with statsd.timer(f"agent.{self.name}.duration"):
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": message}]
            )
            
            # Send metrics
            statsd.gauge(
                f"agent.{self.name}.tokens.prompt",
                response.usage.prompt_tokens
            )
            statsd.gauge(
                f"agent.{self.name}.tokens.completion",
                response.usage.completion_tokens
            )
        
        return {"response": response.choices[0].message.content}
```

---

## 10. Testing with Custom Endpoint

### Unit Tests
```python
import pytest
from unittest.mock import patch, AsyncMock

@pytest.fixture
def mock_client():
    """Mock OpenAI client for testing"""
    with patch('openai.OpenAI') as mock:
        yield mock

@pytest.mark.asyncio
async def test_triage_agent(mock_client):
    """Test triage agent with mock endpoint"""
    agent = TriageOrchestrator(api_endpoint="https://sodeom.com/apis/ai")
    
    # Mock response
    mock_client.return_value.chat.completions.create = AsyncMock(
        return_value=AsyncMock(
            choices=[AsyncMock(message=AsyncMock(content="return_request"))]
        )
    )
    
    result = await agent.process("I want to return my order")
    assert result["response"] == "return_request"
```

### Integration Tests
```python
@pytest.mark.asyncio
async def test_full_pipeline_integration():
    """Test full pipeline with real endpoint"""
    # Requires valid API key in environment
    
    triage = TriageOrchestrator(api_endpoint="https://sodeom.com/apis/ai")
    policy = PolicyAgent(api_endpoint="https://sodeom.com/apis/ai")
    
    # Process message
    triage_result = await triage.process(
        "I want to return my laptop",
        {"customer_id": "CUST-123"}
    )
    
    # Validate policy
    if triage_result["intent"] == "return_request":
        policy_result = await policy.process(
            "Laptop return request",
            {"order_id": "ORD-456"}
        )
        assert "eligible" in policy_result
```

---

## 11. Troubleshooting

### Common Issues

**Issue**: `401 Unauthorized`
```python
# Solution: Check API key
export AI_API_KEY=your-correct-api-key
```

**Issue**: `ConnectionError` to endpoint
```python
# Solution: Verify endpoint URL and network
import requests
response = requests.get("https://sodeom.com/apis/ai/health")
print(response.status_code)  # Should be 200
```

**Issue**: Timeout errors
```python
# Solution: Increase timeout
client = OpenAI(
    api_key=os.getenv("AI_API_KEY"),
    base_url="https://sodeom.com/apis/ai",
    timeout=60.0
)
```

**Issue**: Rate limiting
```python
# Solution: Implement backoff
from tenacity import retry, stop_after_attempt, wait_exponential

@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=4, max=30)
)
def call_api():
    return client.chat.completions.create(...)
```

---

## 12. Quick Start Checklist

- [ ] Set `AI_ENDPOINT=https://sodeom.com/apis/ai` in `.env`
- [ ] Set `AI_API_KEY=your-key` in `.env`
- [ ] Update all agent implementations to use custom endpoint
- [ ] Test connection: `curl https://sodeom.com/apis/ai/v1/models`
- [ ] Run unit tests with mock endpoint
- [ ] Run integration tests with real endpoint
- [ ] Monitor first requests in Datadog/logs
- [ ] Deploy to staging environment
- [ ] Validate in production

---

## References

- Custom Endpoint: `https://sodeom.com/apis/ai`
- Documentation: See ARCHITECTURE.md
- Implementation Guides: claude.md, gemini.md, opencode.md, copilot.md
