# TriageDesk Backend Architecture

## Overview

The backend orchestrates multi-agent workflows, manages sessions, integrates external tools, and provides APIs for the frontend. It uses a custom AI endpoint and implements fault tolerance, caching, and audit logging.

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend Layer                          │
│              (React/Vue/Next.js UI)                          │
└──────────────────────────┬──────────────────────────────────┘
                           │ REST/WebSocket
┌──────────────────────────▼──────────────────────────────────┐
│                   API Gateway Layer                          │
│  (FastAPI/Express, Auth, Rate Limiting, Request Logging)   │
└──────────────────────────┬──────────────────────────────────┘
                           │
    ┌──────────┬───────────┼───────────┬──────────┐
    │          │           │           │          │
┌───▼──┐  ┌───▼───┐  ┌───▼────┐ ┌───▼──┐  ┌────▼────┐
│Triage│  │Policy │  │Resolut-│ │Comm- │  │Escalat- │
│Orch. │  │Agent  │  │ion Ag. │ │Agncy │  │ion Ag.  │
└──┬───┘  └───┬───┘  └───┬────┘ └───┬──┘  └────┬────┘
   │          │          │          │         │
   │      ┌───▼──────────▼──────────▼─────────▼───┐
   │      │   Orchestration Engine                │
   │      │  (Session State, Handoff Logic)       │
   │      └───┬──────────────────────────────────┘
   │          │
   ├─────────┬┼─────────┬──────────┬──────────┐
   │         ││         │          │          │
┌──▼──┐  ┌──▼▼─┐  ┌───▼───┐  ┌──▼──┐  ┌──▼──────┐
│Tools│  │Cache│  │Sessions│  │Audit│  │Sentiment│
│Int. │  │(Redis)   │(Redis) │ │Log  │  │Monitor  │
└─────┘  └─────┘  └────────┘  └─────┘  └─────────┘
   │
   ├──────────────────────┬──────────────────┐
   │                      │                  │
┌──▼──────┐  ┌──────────▼─┐  ┌───────────▼──┐
│External │  │Custom AI   │  │Sentiment     │
│Services │  │Endpoint    │  │Detection API │
│(Stripe, │  │(sodeom.com)│  │              │
│ Zendesk)│  │            │  │              │
└─────────┘  └────────────┘  └──────────────┘
```

---

## Core Components

### 1. API Gateway (FastAPI)
- Request validation and routing
- Authentication & authorization
- Rate limiting (100 req/min per user)
- Request/response logging
- Middleware pipeline

### 2. Orchestration Engine
- Session state management
- Agent handoff logic
- Context passing between agents
- Timeout management
- Error recovery

### 3. Agent Executors
- **Triage Orchestrator** (30s timeout, gpt-4o)
- **Policy Agent** (10s timeout, gpt-4o-mini)
- **Resolution Agent** (15s timeout, gpt-4o)
- **Communication Agent** (10s timeout, gpt-4o-mini)
- **Escalation Agent** (10s timeout, gpt-4o)
- **Sentiment Monitor** (5s timeout, gpt-4o-mini)

### 4. Session Management (Redis)
- Store session state (24h TTL)
- Store user context
- Store conversation history
- Audit log archive (90 days)

### 5. Tool Integration Layer
Core tools:
- `get_customer_profile` → Zendesk
- `process_refund` → Stripe/Internal
- `create_return_label` → Shipping API
- `send_notification` → SendGrid
- `check_fraud_flags` → Fraud detection
- `get_order_history` → Order database
- `update_return_status` → Return DB
- `create_escalation_ticket` → Zendesk

### 6. Sentiment Monitor
- Real-time sentiment analysis
- Escalation triggers (anger > 0.8)
- Metrics collection
- Logging to Datadog

---

## Request Flow

```
1. Frontend sends message to /api/chat
   └─> Message: "I want to return my laptop"

2. API Gateway validates request
   └─> Check auth, rate limit, schema

3. Triage Orchestrator processes message
   └─> Intent: "return_request"
   └─> Route to: PolicyAgent
   └─> Emotion: 0.6 (neutral)

4. Policy Agent validates eligibility
   └─> Customer ID: CUST-123
   └─> Order ID: ORD-456
   └─> Return window: 25 days ✓
   └─> Eligible: YES

5. Resolution Agent processes refund
   └─> Refund amount: $850
   └─> Create return label
   └─> Update order status

6. Communication Agent sends notification
   └─> Email: confirmation + label
   └─> SMS: tracking number

7. Response sent to frontend
   └─> Status: "approved"
   └─> Next steps: instructions

8. Session saved to Redis (24h)
   └─> Audit log saved (90d archive)
```

---

## Session Management

### Session Structure
```json
{
  "session_id": "sess_abc123xyz",
  "customer_id": "CUST-123",
  "created_at": "2026-05-21T10:30:00Z",
  "last_activity": "2026-05-21T10:45:30Z",
  "ttl_seconds": 86400,
  "state": {
    "current_agent": "ResolutionAgent",
    "workflow_stage": "refund_processing",
    "conversation_history": [
      {
        "role": "customer",
        "content": "I want to return my laptop",
        "timestamp": "2026-05-21T10:30:00Z"
      },
      {
        "role": "agent",
        "content": "I can help with that...",
        "agent": "TriageOrchestrator",
        "timestamp": "2026-05-21T10:30:05Z"
      }
    ],
    "context": {
      "order_id": "ORD-456",
      "intent": "return_request",
      "emotion_score": 0.6,
      "eligible": true,
      "refund_amount": 850.00
    }
  },
  "audit": {
    "agents_executed": ["TriageOrchestrator", "PolicyAgent"],
    "tools_called": ["get_customer_profile", "check_fraud_flags"],
    "decisions_made": [
      {
        "agent": "PolicyAgent",
        "decision": "eligible_for_return",
        "reasoning": "Within 30-day window",
        "timestamp": "2026-05-21T10:30:15Z"
      }
    ]
  }
}
```

### Redis Commands
```python
# Store session
redis.setex(
    f"session:{session_id}",
    86400,  # 24 hours
    json.dumps(session_data)
)

# Retrieve session
session = redis.get(f"session:{session_id}")

# Extend TTL on activity
redis.expire(f"session:{session_id}", 86400)

# Archive to long-term storage (90 days)
redis.setex(
    f"audit:{session_id}",
    7776000,  # 90 days
    json.dumps(audit_data)
)
```

---

## Custom AI Endpoint Integration

### Endpoint Configuration
```python
# File: backend/config.py

class AIEndpointConfig:
    """Configuration for custom AI endpoint"""
    
    BASE_URL = "https://sodeom.com/apis/ai"
    
    MODELS = {
        "orchestrator": "gpt-4o",        # Complex reasoning
        "specialist": "gpt-4o-mini",     # Fast responses
        "sentiment": "gpt-4o-mini"       # Classification
    }
    
    TIMEOUTS = {
        "triage": 30,           # seconds
        "policy": 10,
        "resolution": 15,
        "communication": 10,
        "escalation": 10,
        "sentiment": 5
    }
    
    RETRY_CONFIG = {
        "max_retries": 3,
        "initial_delay": 1,      # seconds
        "exponential_base": 2,
        "max_delay": 30
    }
```

### OpenAI Client Setup
```python
from openai import OpenAI

# Initialize client with custom endpoint
client = OpenAI(
    api_key=os.getenv("AI_API_KEY"),
    base_url="https://sodeom.com/apis/ai"
)

# Make request
response = client.chat.completions.create(
    model="gpt-4o",
    messages=[...],
    max_tokens=2048,
    temperature=0.7,
    timeout=30.0
)
```

### Error Handling
```python
from openai import APIError, APIConnectionError, APITimeoutError

try:
    response = client.chat.completions.create(...)
except APITimeoutError as e:
    logger.error(f"Timeout after {e.retry_after}s")
    # Escalate to human
except APIConnectionError as e:
    logger.error(f"Connection failed: {e}")
    # Use fallback response
except APIError as e:
    logger.error(f"API error: {e.message}")
    # Handle gracefully
```

---

## Tool Integration

### Tool Registry
```python
# File: backend/tools.py

class ToolRegistry:
    """Registry for all external tools"""
    
    TOOLS = {
        "get_customer_profile": {
            "service": "zendesk",
            "description": "Fetch customer data",
            "timeout": 5,
            "retry": 3
        },
        "process_refund": {
            "service": "stripe",
            "description": "Process refund transaction",
            "timeout": 10,
            "retry": 2
        },
        "create_return_label": {
            "service": "shipping_api",
            "description": "Generate return shipping label",
            "timeout": 8,
            "retry": 3
        },
        "send_notification": {
            "service": "sendgrid",
            "description": "Send email/SMS",
            "timeout": 5,
            "retry": 3
        }
    }
    
    @staticmethod
    async def execute(tool_name: str, params: dict) -> dict:
        """Execute tool with error handling and retry"""
        tool_config = TOOLS.get(tool_name)
        if not tool_config:
            raise ValueError(f"Unknown tool: {tool_name}")
        
        # Route to appropriate service
        service = tool_config["service"]
        timeout = tool_config["timeout"]
        max_retries = tool_config["retry"]
        
        # Execute with retry
        return await execute_with_retry(
            service,
            params,
            timeout,
            max_retries
        )
```

### Tool Execution with Retry
```python
from tenacity import (
    retry,
    stop_after_attempt,
    wait_exponential,
    retry_if_exception_type
)

@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=10),
    retry=retry_if_exception_type((
        ConnectionError,
        TimeoutError
    ))
)
async def execute_with_retry(service: str, params: dict, timeout: int, max_retries: int):
    """Execute tool with automatic retry"""
    if service == "zendesk":
        return await zendesk_client.get_customer(**params)
    elif service == "stripe":
        return await stripe_client.process_refund(**params)
    # ... other services
```

---

## Orchestration Logic

### Agent Handoff System
```python
# File: backend/orchestration.py

class Orchestrator:
    """Manages agent execution and handoffs"""
    
    AGENT_GRAPH = {
        "TriageOrchestrator": {
            "timeout": 30,
            "next_agents": {
                "return_request": "PolicyAgent",
                "order_status": "TrackingAgent",
                "billing": "BillingAgent",
                "general": "FAQAgent"
            }
        },
        "PolicyAgent": {
            "timeout": 10,
            "next_agents": {
                "eligible": "ResolutionAgent",
                "requires_review": "EscalationAgent",
                "fraud_detected": "EscalationAgent"
            }
        },
        "ResolutionAgent": {
            "timeout": 15,
            "next_agents": {
                "success": "CommunicationAgent",
                "error": "EscalationAgent"
            }
        },
        "CommunicationAgent": {
            "timeout": 10,
            "next_agents": {
                "completed": "END",
                "error": "EscalationAgent"
            }
        }
    }
    
    async def execute_workflow(self, message: str, session_id: str) -> dict:
        """Execute agent workflow with handoffs"""
        session = self.load_session(session_id)
        current_agent = "TriageOrchestrator"
        
        while current_agent != "END":
            # Execute current agent
            agent_instance = self.get_agent(current_agent)
            result = await agent_instance.process(message, session.context)
            
            # Update session
            session.add_agent_execution(current_agent, result)
            
            # Determine next agent
            next_agent = self.get_next_agent(current_agent, result)
            
            # Log decision
            session.add_decision({
                "from_agent": current_agent,
                "to_agent": next_agent,
                "reason": result.get("routing_reason")
            })
            
            current_agent = next_agent
        
        # Save session
        self.save_session(session)
        return session.get_response()
```

---

## Performance Targets

| Metric | Target | Status |
|--------|--------|--------|
| First response | < 3s | Critical |
| Full resolution (80%) | < 30s | Critical |
| Agent timeout | Per config | Critical |
| Error recovery | < 5s | Important |
| Session lookup | < 100ms | Important |
| Tool execution | < 10s | Important |

---

## Monitoring & Observability

### Metrics Collection
```python
from datadog import initialize, api
from statsd import StatsClient

metrics = StatsClient(host="localhost", port=8125)

# Agent execution
metrics.timing("agent.triage.duration_ms", duration_ms)
metrics.increment("agent.triage.executions", tags=["success:true"])

# Tool calls
metrics.timing("tool.refund.duration_ms", duration_ms)
metrics.increment("tool.refund.calls", tags=["service:stripe"])

# Session metrics
metrics.gauge("sessions.active", active_count)
metrics.histogram("session.duration_seconds", duration)
```

### Logging Strategy
```python
import logging
from pythonjsonlogger import jsonlogger

logger = logging.getLogger(__name__)
logHandler = logging.StreamHandler()
formatter = jsonlogger.JsonFormatter()
logHandler.setFormatter(formatter)
logger.addHandler(logHandler)

# Log in JSON for easy parsing
logger.info("agent_execution", extra={
    "agent": "PolicyAgent",
    "duration_ms": 250,
    "session_id": "sess_abc123",
    "status": "success"
})
```

---

## Error Handling Strategy

### Error Classification
```python
class ErrorHandler:
    """Centralized error handling"""
    
    ERROR_CODES = {
        "AGENT_TIMEOUT": 5001,
        "AGENT_ERROR": 5002,
        "TOOL_ERROR": 5003,
        "SESSION_ERROR": 5004,
        "AUTH_ERROR": 4001,
        "RATE_LIMIT": 4002
    }
    
    async def handle(self, error: Exception, context: dict) -> dict:
        """Handle error with appropriate recovery"""
        if isinstance(error, TimeoutError):
            # Escalate to human
            return {"escalate": True, "message": "Taking longer than expected"}
        elif isinstance(error, ToolExecutionError):
            # Retry or use fallback
            return {"retry": True, "message": "Trying again..."}
        elif isinstance(error, AuthenticationError):
            # Redirect to auth
            return {"auth_required": True}
        else:
            # Log and escalate
            logger.error(f"Unhandled error: {error}")
            return {"escalate": True}
```

---

## Caching Strategy

### Multi-Level Cache
```python
# Level 1: In-memory cache (1 minute)
@cache.memoize(timeout=60)
def get_customer_profile(customer_id):
    return zendesk.get_customer(customer_id)

# Level 2: Redis cache (24 hours)
redis.setex(
    f"customer:{customer_id}",
    86400,
    json.dumps(customer_data)
)

# Level 3: Database (permanent)
db.store_customer_profile(customer_data)
```

---

## Security

### API Security
- OAuth 2.0 authentication
- Rate limiting: 100 req/min per user
- Input validation (Pydantic)
- Output sanitization
- CORS policy enforcement

### Data Security
- Session encryption (AES-256)
- Secrets management (HashiCorp Vault)
- Audit logging (all access)
- GDPR compliance (data deletion)
- PCI DSS compliance (payment data)

---

## Deployment Architecture

### Production Setup
```
Load Balancer (AWS ALB)
    ↓
Kubernetes Cluster
    ├─ API Gateway (3 replicas)
    ├─ Agent Services (6 types, 2 replicas each)
    ├─ Redis Cluster (3 nodes)
    ├─ Tool Integration Services
    └─ Monitoring (Datadog, Prometheus)

Database
    ├─ PostgreSQL (Sessions)
    ├─ MongoDB (Audit logs)
    └─ Redis (Cache + Sessions)
```

---

## Version & Status

- **Version**: 1.0.0
- **Last Updated**: May 21, 2026
- **Status**: Production Ready
- **Custom Endpoint**: https://sodeom.com/apis/ai
