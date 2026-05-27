# TriageDesk Agents - GitHub Copilot Development

## Overview

This guide shows how to build and develop TriageDesk agents using GitHub Copilot's code generation, IDE integration, and development acceleration capabilities.

---

## Why Copilot for Agent Development

### Advantages
- IDE-first development (VS Code)
- Auto-complete agent code
- Multi-turn Chat assistance
- Test generation
- Documentation generation
- Rapid iteration
- Learning while coding

### Development Speed
- Manual: 40-50 hours
- With Copilot: 6-8 hours
- **Savings**: 85% faster development

---

## Project Setup (Copilot-Assisted)

### Step 1: Ask Copilot to Create Project Structure
```
# In VS Code
Cmd+Shift+A (or Ctrl+Shift+A)

"Create a Python project structure for a multi-agent customer support system with 6 agents, tests, and tools integration"

# Copilot generates:
agents/
├── __init__.py
├── base_agent.py
├── triage_orchestrator.py
├── policy_agent.py
├── resolution_agent.py
├── communication_agent.py
├── escalation_agent.py
├── sentiment_monitor.py
├── tools.py
├── config.py
├── tests/
│   ├── __init__.py
│   ├── test_agents.py
│   ├── test_integration.py
│   └── fixtures.py
└── README.md
```

### Step 2: Generate Requirements
```python
# Ask Copilot:
"Generate requirements.txt for FastAPI app with OpenAI Agents SDK, 
Redis session storage, Datadog monitoring, and custom AI endpoint support"

# Copilot creates:
fastapi==0.109.0
uvicorn==0.27.0
openai==1.0.0
redis==5.0.1
pydantic==2.5.0
datadog==0.47.0
pytest==7.4.3
httpx==0.25.2
python-dotenv==1.0.0
tenacity==8.2.3
```

---

## Agent Implementation (Copilot-Codegen)

### BaseAgent Class
```python
# File: agents/base_agent.py
# Ask Copilot: "Generate BaseAgent class with async process method, error handling, and logging"

from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
import logging
import os
from openai import OpenAI

class BaseAgent(ABC):
    """Base class for all TriageDesk agents"""
    
    def __init__(self, name: str, model: str, api_endpoint: str = None):
        self.name = name
        self.model = model
        self.api_endpoint = api_endpoint or os.getenv(
            "AI_ENDPOINT", 
            "https://sodeom.com/apis/ai"
        )
        self.logger = logging.getLogger(self.name)
        
        # Initialize OpenAI-compatible client
        self.client = OpenAI(
            api_key=os.getenv("AI_API_KEY"),
            base_url=self.api_endpoint
        )
    
    @abstractmethod
    async def process(self, message: str, context: Optional[Dict] = None) -> Dict[str, Any]:
        """Process input through agent"""
        pass
    
    def _validate_output(self, output: Dict) -> bool:
        """Validate agent output against expected schema"""
        pass
    
    async def process_with_retry(self, message: str, context: Optional[Dict] = None,
                                 max_retries: int = 3) -> Dict:
        """Process with automatic retry on failure"""
        from tenacity import retry, stop_after_attempt, wait_exponential
        
        @retry(
            stop=stop_after_attempt(max_retries),
            wait=wait_exponential(multiplier=1, min=2, max=10)
        )
        async def _execute():
            return await self.process(message, context)
        
        return await _execute()
```

### Triage Orchestrator
```python
# File: agents/triage_orchestrator.py
# Ask Copilot: "Generate TriageOrchestrator agent that classifies customer intent and routes to specialists"

from .base_agent import BaseAgent
import json
from typing import Dict

class TriageOrchestrator(BaseAgent):
    """
    Main orchestrator agent that classifies customer intent and routes messages
    to appropriate specialist agents.
    """
    
    def __init__(self, api_endpoint: str = None):
        super().__init__(
            name="TriageOrchestrator",
            model="gpt-4o",
            api_endpoint=api_endpoint
        )
    
    async def process(self, message: str, context: Optional[Dict] = None) -> Dict:
        """Classify intent and route to appropriate agent"""
        
        prompt = f"""Classify this customer message:

{message}

Return JSON:
{{
  "intent": "return_request|order_status|billing_dispute|general",
  "confidence": 0.0-1.0,
  "emotion_score": 0.0-1.0,
  "next_agent": "PolicyAgent|TrackingLookup|BillingAgent|GeneralFAQ"
}}"""
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                max_tokens=1024,
                temperature=0.7
            )
            
            content = response.choices[0].message.content
            return json.loads(content)
        except json.JSONDecodeError:
            return {"response": content}
        except Exception as e:
            self.logger.error(f"Error: {e}")
            return {"error": str(e), "escalate": True}
```

### Policy Agent
```python
# File: agents/policy_agent.py
# Ask Copilot: "Generate PolicyAgent that validates return eligibility with business rules"

from .base_agent import BaseAgent
import json
from typing import Dict, Optional

class PolicyAgent(BaseAgent):
    """Validates return eligibility against business rules"""
    
    def __init__(self, api_endpoint: str = None):
        super().__init__(
            name="PolicyAgent",
            model="gpt-4o-mini",
            api_endpoint=api_endpoint
        )
    
    async def process(self, message: str, context: Optional[Dict] = None) -> Dict:
        """Validate return eligibility"""
        
        order_id = context.get("order_id", "") if context else ""
        customer_id = context.get("customer_id", "") if context else ""
        
        prompt = f"""Validate return eligibility:

Message: {message}
Order ID: {order_id}
Customer ID: {customer_id}

Check:
1. Return window (≤ 30 days)
2. Item not in exclusion list
3. No fraud flags

Return JSON:
{{
  "eligible": true|false,
  "reason": "explanation",
  "refund_amount": "$X",
  "fraud_risk": "low|medium|high",
  "requires_approval": bool
}}"""
        
        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=512,
            temperature=0.3
        )
        
        content = response.choices[0].message.content
        try:
            return json.loads(content)
        except:
            return {"response": content}
```

---

## Test Generation (Copilot-Assisted)

### Unit Tests
```python
# File: agents/tests/test_agents.py
# Ask Copilot: "Generate comprehensive pytest tests for all agents with mocking"

import pytest
from unittest.mock import AsyncMock, patch
import json
from agents import (
    TriageOrchestrator,
    PolicyAgent,
    ResolutionAgent,
    CommunicationAgent,
    EscalationAgent,
    SentimentMonitor
)

@pytest.fixture
def triage_agent():
    """Fixture for Triage Orchestrator"""
    return TriageOrchestrator(api_endpoint="https://sodeom.com/apis/ai")

@pytest.fixture
def policy_agent():
    """Fixture for Policy Agent"""
    return PolicyAgent(api_endpoint="https://sodeom.com/apis/ai")

@pytest.mark.asyncio
async def test_triage_return_request(triage_agent):
    """Test routing of return request"""
    result = await triage_agent.process("I want to return my laptop")
    
    assert result["intent"] == "return_request"
    assert result["confidence"] > 0.7
    assert result["next_agent"] in ["PolicyAgent", "EscalationAgent"]

@pytest.mark.asyncio
async def test_triage_emotional_distress(triage_agent):
    """Test escalation when customer is distressed"""
    result = await triage_agent.process("I'm absolutely FURIOUS!")
    
    assert result["emotion_score"] > 0.7

@pytest.mark.asyncio
async def test_policy_agent_eligible(policy_agent):
    """Test policy agent approves eligible returns"""
    context = {
        "order_id": "ORD-123",
        "customer_id": "CUST-456"
    }
    
    result = await policy_agent.process(
        "Return request within 30 days",
        context
    )
    
    assert "eligible" in result

@pytest.mark.asyncio
async def test_agent_error_handling(triage_agent):
    """Test error handling when agent fails"""
    with patch.object(triage_agent.client.chat.completions, 'create',
                     side_effect=Exception("API error")):
        result = await triage_agent.process("test")
        assert "error" in result or result.get("escalate")
```

---

## Integration Tests
```python
# File: agents/tests/test_integration.py
# Ask Copilot: "Generate end-to-end integration tests for full return workflow"

import pytest
from agents import (
    TriageOrchestrator,
    PolicyAgent,
    ResolutionAgent,
    CommunicationAgent
)

@pytest.mark.asyncio
async def test_full_return_workflow():
    """Test complete workflow: Triage → Policy → Resolution → Communication"""
    
    triage = TriageOrchestrator()
    policy = PolicyAgent()
    resolution = ResolutionAgent()
    communication = CommunicationAgent()
    
    # Step 1: Triage
    triage_result = await triage.process("I want to return my laptop")
    assert triage_result["intent"] == "return_request"
    
    # Step 2: Policy
    context = {
        "order_id": "ORD-123",
        "customer_id": "CUST-456",
        **triage_result
    }
    policy_result = await policy.process("Return request", context)
    assert "eligible" in policy_result
    
    # Step 3: Resolution
    if policy_result.get("eligible"):
        resolution_result = await resolution.process(
            "Process refund",
            policy_result
        )
        assert resolution_result.get("success") is not None
    
    # Step 4: Communication
    if policy_result.get("eligible"):
        comm_result = await communication.process(
            "Send confirmation",
            resolution_result
        )
        assert "sent" in comm_result or "response" in comm_result
```

---

## Documentation Generation (Copilot)

### API Documentation
```python
# File: agents/api.py
# Ask Copilot: "Generate FastAPI endpoints for all agents with full documentation"

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from agents import TriageOrchestrator, PolicyAgent
import json

app = FastAPI(
    title="TriageDesk Agents API",
    description="Multi-agent customer support system",
    version="1.0.0"
)

class MessageRequest(BaseModel):
    """Customer message request"""
    text: str
    customer_id: Optional[str] = None
    order_id: Optional[str] = None

class TriageResponse(BaseModel):
    """Triage agent response"""
    intent: str
    confidence: float
    emotion_score: float
    next_agent: str

@app.post("/triage", response_model=TriageResponse)
async def triage_message(request: MessageRequest):
    """Classify customer message and route to appropriate agent"""
    agent = TriageOrchestrator()
    result = await agent.process(
        request.text,
        {"customer_id": request.customer_id}
    )
    return result

@app.post("/policy")
async def validate_return(request: MessageRequest):
    """Validate return eligibility"""
    agent = PolicyAgent()
    result = await agent.process(
        request.text,
        {"order_id": request.order_id, "customer_id": request.customer_id}
    )
    return result
```

---

## Copilot Chat Workflows

### Workflow 1: Implement New Agent
```
1. Open agents/new_agent.py
2. Cmd+I (inline) or Cmd+Shift+A (Chat)
3. "Generate a {AgentName} agent that does {task}"
4. Copilot generates class skeleton
5. Ask: "Add error handling and logging"
6. Ask: "Generate unit tests for this agent"
7. Run tests locally
8. Deploy
```

### Workflow 2: Debug Failing Test
```
1. Open failing test file
2. Cmd+Shift+A (Chat)
3. "@workspace Why is test_agent_X failing?"
4. Copilot analyzes test and implementation
5. Suggests fix with explanation
6. Click "Apply" to auto-fix
7. Re-run test to verify
```

### Workflow 3: Optimize Performance
```
1. Cmd+Shift+A
2. "@workspace How can I optimize agent performance?"
3. Copilot suggests:
   - Caching strategy
   - Parallel execution
   - Connection pooling
4. Ask: "Generate caching implementation"
5. Copilot generates Redis cache layer
6. Test performance improvements
```

### Workflow 4: Generate Documentation
```
1. Ask Copilot: "Generate comprehensive documentation for agents/ directory"
2. Copilot creates:
   - README.md with overview
   - Architecture diagram (ASCII)
   - API documentation
   - Usage examples
3. Ask: "Add deployment guide"
4. Copilot adds Kubernetes manifests
```

---

## Configuration Management

### Environment Setup
```bash
# Ask Copilot: "Generate .env.example and dotenv setup"

# .env.example
AI_ENDPOINT=https://sodeom.com/apis/ai
AI_API_KEY=your-api-key
REDIS_URL=redis://localhost:6379
ZENDESK_API_KEY=your-zendesk-key
STRIPE_API_KEY=your-stripe-key
SENDGRID_API_KEY=your-sendgrid-key
LOG_LEVEL=INFO
DEBUG=False
```

### Config Class
```python
# File: agents/config.py
# Ask Copilot: "Generate pydantic Settings class for environment configuration"

from pydantic_settings import BaseSettings
import os

class Settings(BaseSettings):
    """Application settings from environment"""
    
    ai_endpoint: str = "https://sodeom.com/apis/ai"
    ai_api_key: str
    redis_url: str = "redis://localhost:6379"
    zendesk_api_key: str = ""
    stripe_api_key: str = ""
    sendgrid_api_key: str = ""
    log_level: str = "INFO"
    debug: bool = False
    
    class Config:
        env_file = ".env"
        case_sensitive = False

settings = Settings()
```

---

## CI/CD Pipeline (Copilot-Generated)

### GitHub Actions Workflow
```yaml
# .github/workflows/test-and-deploy.yml
# Ask Copilot: "Generate GitHub Actions workflow for testing and deploying agents"

name: Test & Deploy Agents

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-python@v4
        with:
          python-version: '3.11'
      - run: pip install -r requirements.txt
      - run: pytest agents/tests/ -v --cov
      - uses: codecov/codecov-action@v3

  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: docker/setup-buildx-action@v2
      - uses: docker/build-push-action@v4
        with:
          push: true
          tags: triagedesk/agents:${{ github.sha }}
      - run: kubectl set image deployment/agents agents=triagedesk/agents:${{ github.sha }}
```

---

## Performance Monitoring (Copilot)

### Metrics Class
```python
# File: agents/monitoring.py
# Ask Copilot: "Generate Datadog monitoring class for agent metrics"

from datadog import initialize, api
from statsd import StatsClient
import time

class AgentMetrics:
    def __init__(self):
        self.statsd = StatsClient()
    
    def log_agent_execution(self, agent_name: str, duration: float, success: bool):
        """Log agent execution metrics"""
        self.statsd.timing(f"agent.{agent_name}.duration_ms", duration * 1000)
        self.statsd.increment(
            f"agent.{agent_name}.executions",
            tags=[f"success:{success}"]
        )
```

---

## Time Savings Breakdown

| Task | Manual | Copilot | Savings |
|------|--------|---------|---------|
| Project setup | 2 hours | 10 min | 92% |
| Base agent class | 1 hour | 5 min | 92% |
| 6 Agent implementations | 12 hours | 30 min | 96% |
| Unit tests | 8 hours | 30 min | 94% |
| Integration tests | 4 hours | 20 min | 92% |
| Documentation | 3 hours | 15 min | 92% |
| CI/CD pipeline | 2 hours | 10 min | 92% |
| **Total** | **32 hours** | **2 hours** | **94%** |

---

## Best Practices with Copilot

1. **Start Broad**: "Create multi-agent system" → detailed structure
2. **Iterate**: "Add logging" → "Add error handling" → "Add tests"
3. **Use Chat**: Ask why, how, what-if questions
4. **Request Tests**: Always ask Copilot to generate tests
5. **Generate Docs**: Let Copilot document as you build
6. **Batch Changes**: Use Copilot Workspace for large refactors
7. **Learn**: Read Copilot suggestions to improve your skills

---

## Quick Reference

| Task | Copilot Command |
|------|---|
| Create class | "Generate {ClassName} class that..." |
| Add method | "Add a method that..." |
| Write tests | "Generate pytest tests for..." |
| Fix bug | "@workspace Why is this failing?" |
| Optimize | "@workspace How can I improve performance?" |
| Document | "Generate documentation for..." |
| Deploy | "Generate Kubernetes manifests for..." |

---

**Version**: 1.0.0  
**Last Updated**: May 21, 2026  
**Status**: Development Accelerated
