# TriageDesk Agents - Architecture

## Overview

The **agents** directory contains the core multi-agent system implementation. It houses 6 specialized agents that work together to handle customer support, returns, and inquiries.

---

## 6 Core Agents

### 1. Triage Orchestrator
**File**: `triage_orchestrator.py`
**Model**: GPT-4o
**Role**: Entry point, intent classification, routing

**Responsibilities**:
- Classify customer intent (return, tracking, billing, general)
- Assess emotional tone (sentiment scoring 0.0-1.0)
- Route to appropriate specialist agent
- Maintain conversation context
- Flag edge cases for human escalation

**Input**: Customer message + context
**Output**: 
```json
{
  "intent": "return_request|order_status|billing_dispute|general",
  "confidence": 0.8-1.0,
  "emotion_score": 0.0-1.0,
  "next_agent": "PolicyAgent|TrackingLookup|BillingAgent",
  "escalate_to_human": bool
}
```

---

### 2. Policy Agent
**File**: `policy_agent.py`
**Model**: GPT-4o-mini
**Role**: Return eligibility validation

**Responsibilities**:
- Check return window (≤ 30 days)
- Validate item not in exclusion list
- Cross-reference fraud history
- Assess return condition
- Provide approval/denial with reasoning

**Input**: Order details + customer profile
**Output**:
```json
{
  "eligible": true|false,
  "reason": "string",
  "fraud_risk": "low|medium|high",
  "refund_amount": "$X",
  "escalate": bool
}
```

---

### 3. Resolution Agent
**File**: `resolution_agent.py`
**Model**: GPT-4o-mini
**Role**: Execute approved resolutions

**Responsibilities**:
- Process refunds (≤ $500)
- Generate return labels
- Initiate replacements
- Apply loyalty credits
- Log resolution outcomes

**Input**: Approved policy decision
**Output**:
```json
{
  "success": true|false,
  "action_taken": "refund_issued|label_generated|replacement_ordered",
  "details": {
    "refund_id": "REF-123456",
    "tracking": "FEDEX123"
  }
}
```

---

### 4. Communication Agent
**File**: `communication_agent.py`
**Model**: GPT-4o-mini
**Role**: Customer-facing messages

**Responsibilities**:
- Draft empathetic responses
- Send emails, SMS, chat messages
- Maintain brand voice
- Include tracking/refund info
- Personalize messages

**Input**: Resolution action + customer profile
**Output**:
```json
{
  "channel": "email|sms|chat",
  "body": "message text",
  "attachments": ["label_image"],
  "sent": true
}
```

---

### 5. Escalation Agent
**File**: `escalation_agent.py`
**Model**: GPT-4o
**Role**: Edge case handling, human escalation

**Responsibilities**:
- Detect high-value orders (> $2,000)
- Flag legal threats
- Identify repeat fraud
- Assess emotional distress (sentiment > 0.7)
- Route to human queue with full context

**Input**: Triage + policy decision + context
**Output**:
```json
{
  "escalate": true,
  "priority": "urgent|high|normal",
  "reason": "legal_threat|high_value|emotional_distress",
  "ticket_id": "TICKET-123456"
}
```

---

### 6. Sentiment Monitor
**File**: `sentiment_monitor.py`
**Model**: GPT-4o-mini
**Role**: Emotional guardrail

**Responsibilities**:
- Monitor incoming messages
- Detect emotional distress
- Flag toxic language
- Override routing to escalation
- Score sentiment (0.0-1.0)

**Input**: Customer message
**Output**:
```json
{
  "sentiment_score": 0.0-1.0,
  "override": bool,
  "override_reason": "string"
}
```

---

## Agent Implementation Pattern

### Base Agent Class
```python
from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
import logging

class BaseAgent(ABC):
    def __init__(self, name: str, model: str, api_endpoint: str = None):
        self.name = name
        self.model = model
        self.api_endpoint = api_endpoint or "https://sodeom.com/apis/ai"
        self.logger = logging.getLogger(self.name)
    
    @abstractmethod
    async def process(self, message: str, context: Optional[Dict] = None) -> Dict[str, Any]:
        """Process input through agent"""
        pass
    
    def _validate_output(self, output: Dict) -> bool:
        """Validate agent output against schema"""
        pass
```

### Agent Registration
```python
# agents/__init__.py
from .triage_orchestrator import TriageOrchestrator
from .policy_agent import PolicyAgent
from .resolution_agent import ResolutionAgent
from .communication_agent import CommunicationAgent
from .escalation_agent import EscalationAgent
from .sentiment_monitor import SentimentMonitor

AGENTS = {
    "triage": TriageOrchestrator(),
    "policy": PolicyAgent(),
    "resolution": ResolutionAgent(),
    "communication": CommunicationAgent(),
    "escalation": EscalationAgent(),
    "sentiment": SentimentMonitor(),
}
```

---

## Agent Flow & Handoff Pattern

```
Customer Message
       ↓
[Sentiment Monitor] ← runs in parallel
       ↓
   Score > 0.7? ──YES→ [Escalation Agent] → Human
       ↓ NO
[Triage Orchestrator]
       ↓
[Intent Classification]
       ├─→ return_request ──→ [Policy Agent]
       │                           ↓
       │                    eligible? ──NO→ [Escalation]
       │                           ↓ YES
       │                    [Resolution Agent]
       │                           ↓
       │                    [Communication Agent]
       │
       ├─→ order_status ──→ [Tracking Lookup]
       ├─→ billing_dispute ──→ [Billing Agent]
       └─→ general_inquiry ──→ [FAQ Agent]
```

---

## Agent Configuration

### Environment Variables
```bash
AI_ENDPOINT=https://sodeom.com/apis/ai
AI_API_KEY=your-api-key
AGENT_TIMEOUT=30
AGENT_RETRIES=3
```

### Agent Initialization
```python
# agents/config.py
AGENT_CONFIG = {
    "triage": {
        "model": "gpt-4o",
        "temperature": 0.7,
        "max_tokens": 1024,
        "timeout": 30
    },
    "policy": {
        "model": "gpt-4o-mini",
        "temperature": 0.5,
        "max_tokens": 512,
        "timeout": 10
    },
    "resolution": {
        "model": "gpt-4o-mini",
        "temperature": 0.3,
        "max_tokens": 512,
        "timeout": 15
    },
    # ... more agents
}
```

---

## Tools & Integrations

### Agent-Specific Tools

| Agent | Tools |
|-------|-------|
| **Triage** | get_customer_profile, check_return_policy |
| **Policy** | get_order_details, check_exclusion_list, check_fraud_history |
| **Resolution** | process_refund, create_return_label, create_replacement_order |
| **Communication** | send_notification, get_brand_guidelines |
| **Escalation** | create_human_ticket, get_customer_history, log_escalation |
| **Sentiment** | None (pure analysis) |

---

## Testing Agents

### Unit Tests
```python
# agents/tests/test_triage_orchestrator.py
import pytest
from agents import TriageOrchestrator

@pytest.mark.asyncio
async def test_triage_return_request():
    agent = TriageOrchestrator()
    result = await agent.process("I want to return my laptop")
    assert result["intent"] == "return_request"
    assert result["confidence"] > 0.7

@pytest.mark.asyncio
async def test_triage_emotional_distress():
    agent = TriageOrchestrator()
    result = await agent.process("I'm FURIOUS about this!")
    assert result["emotion_score"] > 0.7
    assert result["escalate_to_human"] == True
```

### Integration Tests
```python
# agents/tests/test_agent_pipeline.py
@pytest.mark.asyncio
async def test_full_return_pipeline():
    """Test Triage → Policy → Resolution → Communication"""
    triage = TriageOrchestrator()
    policy = PolicyAgent()
    resolution = ResolutionAgent()
    communication = CommunicationAgent()
    
    # Step 1: Triage
    triage_result = await triage.process("I want to return my order")
    assert triage_result["intent"] == "return_request"
    
    # Step 2: Policy
    policy_result = await policy.process(
        "Return request",
        {"order_id": "ORD-123"}
    )
    assert "eligible" in policy_result
    
    # Step 3: Resolution (if approved)
    if policy_result["eligible"]:
        resolution_result = await resolution.process(
            "Process refund",
            policy_result
        )
        assert resolution_result["success"]
    
    # Step 4: Communication
    comm_result = await communication.process(
        "Send confirmation",
        resolution_result
    )
    assert comm_result["sent"]
```

---

## Monitoring & Observability

### Agent Metrics
```python
# agents/observability.py
from datadog import initialize, api
from statsd import StatsClient

class AgentMetrics:
    def __init__(self):
        self.statsd = StatsClient()
    
    def log_agent_execution(self, agent_name: str, duration: float, success: bool):
        """Log agent execution metrics"""
        self.statsd.timing(f"agent.{agent_name}.duration", duration)
        self.statsd.increment(
            f"agent.{agent_name}.executions",
            tags=[f"success:{success}"]
        )
    
    def log_intent_classification(self, intent: str, confidence: float):
        """Log intent classification"""
        self.statsd.gauge(f"intent.{intent}.confidence", confidence)
```

### Logging
```python
# agents/logging.py
import logging

def setup_agent_logging():
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        handlers=[
            logging.FileHandler('logs/agents.log'),
            logging.StreamHandler()
        ]
    )
```

---

## Performance Optimization

### Caching
```python
# agents/cache.py
from functools import lru_cache
import redis

class AgentCache:
    def __init__(self, redis_url="redis://localhost:6379"):
        self.redis = redis.from_url(redis_url)
    
    async def get_customer_profile_cached(self, customer_id: str):
        """Cache customer profiles for 1 hour"""
        key = f"customer:{customer_id}"
        cached = self.redis.get(key)
        if cached:
            return json.loads(cached)
        
        # Fetch from API
        profile = await fetch_customer_profile(customer_id)
        self.redis.setex(key, 3600, json.dumps(profile))
        return profile
```

### Parallel Execution
```python
# agents/orchestration.py
import asyncio

async def execute_agents_in_parallel(agents: List[BaseAgent], context: Dict):
    """Execute multiple agents concurrently"""
    tasks = [
        agent.process(context)
        for agent in agents
    ]
    results = await asyncio.gather(*tasks)
    return results
```

---

## Error Handling

### Graceful Degradation
```python
# agents/error_handling.py
from tenacity import retry, stop_after_attempt, wait_exponential

class ResilientAgent(BaseAgent):
    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=2, max=10)
    )
    async def process(self, message: str, context: Optional[Dict] = None) -> Dict:
        """Process with automatic retry"""
        try:
            return await self._execute(message, context)
        except Exception as e:
            self.logger.error(f"Agent {self.name} failed: {e}")
            return {
                "success": False,
                "error": str(e),
                "escalate": True
            }
```

---

## File Structure

```
agents/
├── __init__.py
├── base_agent.py              # BaseAgent class
├── triage_orchestrator.py      # Triage agent
├── policy_agent.py             # Policy agent
├── resolution_agent.py         # Resolution agent
├── communication_agent.py       # Communication agent
├── escalation_agent.py         # Escalation agent
├── sentiment_monitor.py        # Sentiment agent
├── config.py                   # Agent configuration
├── observability.py            # Metrics and logging
├── cache.py                    # Caching utilities
├── error_handling.py           # Error handling
├── tests/
│   ├── test_agents.py
│   ├── test_agent_pipeline.py
│   └── fixtures.py
└── README.md
```

---

## Quick Start

### 1. Initialize Agents
```python
from agents import TriageOrchestrator, PolicyAgent

triage = TriageOrchestrator(api_endpoint="https://sodeom.com/apis/ai")
policy = PolicyAgent(api_endpoint="https://sodeom.com/apis/ai")
```

### 2. Process Message
```python
result = await triage.process("I want to return my order")
print(result["intent"])  # "return_request"
print(result["next_agent"])  # "PolicyAgent"
```

### 3. Run Tests
```bash
pytest agents/tests/ -v
```

---

## Next Steps

1. Implement base agent class
2. Create individual agent classes
3. Write unit and integration tests
4. Set up observability and logging
5. Deploy to production

---

**Version**: 1.0.0  
**Last Updated**: May 21, 2026  
**Status**: Architecture Complete
