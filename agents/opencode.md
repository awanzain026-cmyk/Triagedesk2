# TriageDesk Agents - OpenCode Implementation

## Overview

This guide shows how to implement and deploy TriageDesk agents using OpenCode's local-first, composable agent architecture.

---

## OpenCode Agent Definitions

### Directory Structure
```
agents/
├── opencode.jsonc           # OpenCode configuration
├── base_agent.py            # Base agent class
├── triage_orchestrator.py
├── policy_agent.py
├── resolution_agent.py
├── communication_agent.py
├── escalation_agent.py
├── sentiment_monitor.py
└── tests/
```

---

## OpenCode Configuration (opencode.jsonc)

```jsonc
{
  "apiEndpoint": "https://sodeom.com/apis/ai",
  "workspace": {
    "name": "TriageDesk",
    "description": "Customer support & returns orchestrator"
  },
  
  "agents": {
    "TriageOrchestrator": {
      "type": "main",
      "model": "gpt-4o",
      "apiEndpoint": "https://sodeom.com/apis/ai",
      "instructions": "file://./triage_prompt.txt",
      "tools": ["get_customer_profile", "check_return_policy"],
      "subagents": ["PolicyAgent", "ResolutionAgent", "EscalationAgent"],
      "timeout": 30,
      "temperature": 0.7,
      "maxTokens": 1024
    },
    
    "PolicyAgent": {
      "type": "subagent",
      "model": "gpt-4o-mini",
      "apiEndpoint": "https://sodeom.com/apis/ai",
      "instructions": "file://./policy_prompt.txt",
      "parent": "TriageOrchestrator",
      "tools": ["get_order_details", "check_exclusion_list", "check_fraud_history"],
      "timeout": 10,
      "temperature": 0.5,
      "maxTokens": 512
    },
    
    "ResolutionAgent": {
      "type": "subagent",
      "model": "gpt-4o-mini",
      "apiEndpoint": "https://sodeom.com/apis/ai",
      "instructions": "file://./resolution_prompt.txt",
      "parent": "TriageOrchestrator",
      "tools": ["process_refund", "create_return_label", "create_replacement_order"],
      "timeout": 15,
      "temperature": 0.3,
      "maxTokens": 512
    },
    
    "CommunicationAgent": {
      "type": "subagent",
      "model": "gpt-4o-mini",
      "apiEndpoint": "https://sodeom.com/apis/ai",
      "instructions": "file://./communication_prompt.txt",
      "parent": "TriageOrchestrator",
      "tools": ["send_notification"],
      "timeout": 10,
      "temperature": 0.7,
      "maxTokens": 512
    },
    
    "EscalationAgent": {
      "type": "subagent",
      "model": "gpt-4o",
      "apiEndpoint": "https://sodeom.com/apis/ai",
      "instructions": "file://./escalation_prompt.txt",
      "parent": "TriageOrchestrator",
      "tools": ["create_human_ticket", "get_customer_history", "log_escalation"],
      "timeout": 10,
      "temperature": 0.7,
      "maxTokens": 1024
    },
    
    "SentimentMonitor": {
      "type": "guardrail",
      "model": "gpt-4o-mini",
      "apiEndpoint": "https://sodeom.com/apis/ai",
      "instructions": "file://./sentiment_prompt.txt",
      "parent": "TriageOrchestrator",
      "timeout": 5
    }
  },
  
  "tools": {
    "get_customer_profile": {
      "type": "api",
      "endpoint": "https://api.example.com/customers/{customer_id}",
      "method": "GET",
      "auth": "bearer",
      "timeout": 5,
      "cache": {
        "enabled": true,
        "ttl": 3600
      }
    },
    
    "get_order_details": {
      "type": "api",
      "endpoint": "https://api.example.com/orders/{order_id}",
      "method": "GET",
      "auth": "bearer",
      "timeout": 5
    },
    
    "check_exclusion_list": {
      "type": "database",
      "query": "SELECT * FROM exclusions WHERE category = ?",
      "timeout": 5
    },
    
    "check_fraud_history": {
      "type": "database",
      "query": "SELECT COUNT(*) as count FROM fraud_flags WHERE customer_id = ?",
      "timeout": 5
    },
    
    "process_refund": {
      "type": "api",
      "endpoint": "https://payment.example.com/refunds",
      "method": "POST",
      "auth": "bearer",
      "timeout": 10,
      "requiresApproval": true
    },
    
    "create_return_label": {
      "type": "external_command",
      "command": "./scripts/generate_label.sh",
      "timeout": 15
    },
    
    "send_notification": {
      "type": "webhook",
      "url": "https://notifications.example.com/send",
      "timeout": 10
    },
    
    "create_human_ticket": {
      "type": "api",
      "endpoint": "https://zendesk.example.com/api/tickets",
      "method": "POST",
      "auth": "bearer",
      "timeout": 10
    }
  },
  
  "session": {
    "store": "redis://localhost:6379",
    "ttl": 86400,
    "auditTtl": 7776000
  },
  
  "observability": {
    "tracing": {
      "enabled": true,
      "exporter": "otel",
      "endpoint": "http://localhost:4317"
    },
    "logging": {
      "level": "info",
      "output": "file://./logs/agents.log"
    },
    "metrics": {
      "enabled": true,
      "endpoint": "http://datadog.example.com"
    }
  }
}
```

---

## Agent Implementation (OpenCode Pattern)

### Base Agent Class
```python
# agents/base_agent.py
from typing import Dict, Any, Optional
import logging

class BaseAgent:
    def __init__(self, name: str, model: str, api_endpoint: str = None):
        self.name = name
        self.model = model
        self.api_endpoint = api_endpoint or "https://sodeom.com/apis/ai"
        self.logger = logging.getLogger(name)
    
    async def process(self, message: str, context: Optional[Dict] = None) -> Dict[str, Any]:
        """Process input through agent"""
        self.logger.info(f"[{self.name}] Processing: {message[:50]}...")
        
        # Call agent with custom endpoint
        from openai import OpenAI
        
        client = OpenAI(
            api_key=os.getenv("AI_API_KEY"),
            base_url=self.api_endpoint
        )
        
        response = client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "user", "content": message}
            ],
            temperature=0.7
        )
        
        return {"response": response.choices[0].message.content}
```

### Triage Orchestrator
```python
# agents/triage_orchestrator.py
from .base_agent import BaseAgent
import json

class TriageOrchestrator(BaseAgent):
    def __init__(self, api_endpoint: str = None):
        super().__init__(
            name="TriageOrchestrator",
            model="gpt-4o",
            api_endpoint=api_endpoint
        )
    
    async def process(self, message: str, context: Optional[Dict] = None) -> Dict:
        """Classify intent and route to specialist"""
        self.logger.info(f"Triaging: {message[:50]}...")
        
        # Get sentiment first (guardrail check)
        sentiment = await self._check_sentiment(message)
        if sentiment["score"] > 0.7:
            return {
                "intent": "escalation",
                "emotion_score": sentiment["score"],
                "next_agent": "EscalationAgent",
                "escalate_to_human": True,
                "reason": "high_emotional_distress"
            }
        
        # Classify intent
        prompt = f"""Classify this customer message:
        
{message}

Return JSON:
{{
  "intent": "return_request|order_status|billing_dispute|general",
  "confidence": 0.0-1.0,
  "next_agent": "PolicyAgent|TrackingLookup|BillingAgent|GeneralFAQ"
}}"""
        
        response = await super().process(prompt, context)
        return json.loads(response["response"])
    
    async def _check_sentiment(self, message: str) -> Dict:
        """Check sentiment via SentimentMonitor"""
        # Implementation uses subagent
        pass
```

---

## CLI Usage

### Run Agent from CLI
```bash
# Invoke triage agent
opencode /triage "I want to return my laptop"

# View agent status
opencode agents list
opencode agents describe TriageOrchestrator

# Run test flow
opencode test TriageOrchestrator \
  --input "I have a damaged laptop" \
  --context '{"customer_id": "CUST-123"}'

# View logs
opencode logs tail -f
opencode logs grep "escalation"
```

---

## Testing Agents (OpenCode)

### Unit Tests
```python
# agents/tests/test_triage.py
import pytest
from agents import TriageOrchestrator

@pytest.mark.asyncio
async def test_triage_return_request():
    agent = TriageOrchestrator(
        api_endpoint="https://sodeom.com/apis/ai"
    )
    
    result = await agent.process("I want to return my order")
    
    assert result["intent"] == "return_request"
    assert result["next_agent"] in ["PolicyAgent", "EscalationAgent"]
    assert result["confidence"] > 0.5
```

### Run Tests
```bash
opencode test agents/
pytest agents/tests/ -v
```

---

## Deployment (Kubernetes)

### Docker Image
```dockerfile
# Dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY agents/ ./agents/
COPY opencode.jsonc .

ENV AI_ENDPOINT=https://sodeom.com/apis/ai
ENV OPENCODE_SESSION_STORE=redis://redis:6379

CMD ["opencode", "serve", "--port", "8080"]
```

### Kubernetes Manifest
```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: triagedesk-agents
spec:
  replicas: 3
  selector:
    matchLabels:
      app: triagedesk-agents
  template:
    metadata:
      labels:
        app: triagedesk-agents
    spec:
      containers:
      - name: agents
        image: triagedesk/agents:1.0.0
        ports:
        - containerPort: 8080
        env:
        - name: AI_ENDPOINT
          value: "https://sodeom.com/apis/ai"
        - name: AI_API_KEY
          valueFrom:
            secretKeyRef:
              name: ai-credentials
              key: api-key
        - name: OPENCODE_SESSION_STORE
          value: "redis://redis:6379"
        resources:
          requests:
            cpu: 500m
            memory: 512Mi
          limits:
            cpu: 2000m
            memory: 2Gi
```

---

## Local Development

### Setup
```bash
# Install OpenCode
pip install opencode

# Copy configuration
cp opencode.jsonc ./agents/

# Set environment
export AI_ENDPOINT=https://sodeom.com/apis/ai
export AI_API_KEY=your-key
export OPENCODE_SESSION_STORE=redis://localhost:6379
```

### Run Locally
```bash
# Start OpenCode
opencode serve --port 8080 --workers 2

# In another terminal, test
opencode /triage "I want to return my product"
```

### Monitor
```bash
# View logs
opencode logs tail -f

# Check metrics
opencode metrics --dashboard
```

---

## Advanced Features

### Agent Composition
```python
# agents/orchestration.py
from opencode import Agent, HandoffPattern

async def run_return_workflow(message: str, customer_id: str):
    """
    Execute full workflow:
    Triage → Policy → Resolution → Communication
    """
    context = {"customer_id": customer_id}
    
    # Step 1: Triage
    triage = TriageOrchestrator()
    triage_result = await triage.process(message, context)
    
    if triage_result["intent"] != "return_request":
        return triage_result
    
    # Step 2: Policy (handoff to subagent)
    policy = PolicyAgent()
    policy_result = await policy.process(
        message,
        {**context, **triage_result}
    )
    
    if not policy_result.get("eligible"):
        # If not eligible, escalate
        escalation = EscalationAgent()
        return await escalation.process(message, policy_result)
    
    # Step 3: Resolution
    resolution = ResolutionAgent()
    resolution_result = await resolution.process(message, policy_result)
    
    # Step 4: Communication
    communication = CommunicationAgent()
    comm_result = await communication.process(message, resolution_result)
    
    return comm_result
```

### Custom Guardrails
```python
# agents/guardrails.py
from opencode import Guardrail

class PiiScrubber(Guardrail):
    """Input guardrail: Remove PII before processing"""
    
    async def check(self, message: str) -> str:
        # Remove credit cards, SSNs, etc.
        return self._scrub_pii(message)

class BrandVoiceChecker(Guardrail):
    """Output guardrail: Enforce brand voice"""
    
    async def check(self, response: str) -> bool:
        # Check for prohibited language
        return self._is_brand_safe(response)
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Agent timeout | Increase timeout in opencode.jsonc |
| Tool failure | Check tool endpoint and auth |
| Session loss | Verify Redis connection |
| Metric mismatch | Check observability config |

---

## Quick Reference

| Task | Command |
|------|---------|
| List agents | `opencode agents list` |
| Test agent | `opencode test AgentName` |
| View logs | `opencode logs tail -f` |
| Deploy | `kubectl apply -f k8s/` |
| Monitor | `opencode observe --dashboard` |

---

**Version**: 1.0.0  
**Last Updated**: May 21, 2026  
**Status**: Ready for Deployment
