# Customer Support & Returns Orchestrator - OpenCode Implementation Guide

## Overview
This document tailors the multi-agent system architecture to OpenCode's strengths: local-first execution, composable agent workflows, multi-tool orchestration, and seamless integration with your development environment.

## Executive Summary
**System Purpose**: Production-grade multi-agent system for autonomous handling of customer inquiries, complaints, and return requests.

**Key Metrics**:
- Average resolution time: < 30 seconds (80%+ of cases)
- Cost reduction: 60–80% vs. manual support
- CSAT improvement: +22 percentage points
- Return fraud detection: > 95%

## Why OpenCode for This System

1. **Local-First Orchestration**: Run agents locally, no cloud lock-in
2. **Composable Workflows**: Chain multiple agents seamlessly
3. **Multi-Tool Integration**: SSH, databases, APIs all in one agent
4. **Slash Commands**: Quick agent invocation from CLI
5. **Custom Subagents**: Extend with domain-specific agents
6. **Observability**: Full tracing and audit logs
7. **No API Keys in Prompts**: Secure credential injection

---

## Agent Architecture for OpenCode

### Architecture Overview

```
Customer Message
       |
       v
OpenCode Workspace
  |
  +-- [Triage Agent] (main orchestrator)
       |
       +-- [Policy Agent] (specialist)
       +-- [Resolution Agent] (specialist)
       +-- [Communication Agent] (specialist)
       +-- [Escalation Agent] (specialist)
       +-- [Sentiment Monitor] (guardrail)
```

OpenCode will manage:
- Agent creation and lifecycle
- Tool registration and invocation
- Session state across agents
- Fallback to human queue

---

### 1. Triage Orchestrator Agent (Main Agent)
**Role**: Entry point, intent classification, routing decision

**Why OpenCode**: Main agent manages subagent handoffs and context passing.

**Implementation Pattern**:
```bash
# CLI invocation
opencode /triage "Customer wants to return a laptop"

# Or within workflow
agents create TriageOrchestrator \
  --model gpt-4o \
  --instructions "triage_prompt.md" \
  --tools get_customer_profile,check_return_policy \
  --subagents PolicyAgent,ResolutionAgent,EscalationAgent
```

**Responsibilities**:
- Classify intent (return, tracking, billing, general)
- Manage handoffs to specialist subagents
- Maintain session context
- Flag edge cases for human escalation
- Route through Sentiment Monitor guardrail

**Agent Definition** (agents.yaml):
```yaml
agents:
  TriageOrchestrator:
    type: main
    model: gpt-4o
    instructions: |
      You are a customer support triage expert using OpenCode.
      Your job is to classify customer intent and route to specialists.
      
      Intents: return_request, order_status, billing_dispute, general_inquiry
      
      For returns:
      1. Extract customer ID and order ID
      2. Handoff to PolicyAgent (use: agent handoff PolicyAgent with context)
      3. Wait for policy decision
      4. If approved: handoff to ResolutionAgent
      5. If escalation needed: handoff to EscalationAgent
      
      Always check sentiment first. If distressed (>0.7):
        → override route to EscalationAgent
      
      Return:
      {
        "intent": "...",
        "confidence": 0.9,
        "emotion_score": 0.3,
        "next_agent": "PolicyAgent|EscalationAgent|...",
        "context": {...}
      }
    
    tools:
      - get_customer_profile
      - check_return_policy
    
    subagents:
      - PolicyAgent
      - ResolutionAgent
      - EscalationAgent
      - SentimentMonitor
```

**Tool Definitions** (tools.yaml):
```yaml
tools:
  get_customer_profile:
    description: Fetch customer order history and fraud flags
    type: api
    endpoint: https://api.company.com/customers/{customer_id}
    auth: bearer_token
    parameters:
      - name: customer_id
        type: string
        required: true
  
  check_return_policy:
    description: Validate return eligibility
    type: database
    query: |
      SELECT * FROM return_policies 
      WHERE item_category = ? 
      AND return_window_days >= ?
    parameters:
      - name: item_category
        type: string
      - name: days_since_purchase
        type: integer
```

---

### 2. Policy Agent (Subagent)
**Role**: Validate return eligibility

**Implementation Pattern**:
```yaml
agents:
  PolicyAgent:
    type: subagent
    model: gpt-4o-mini
    instructions: |
      You validate return eligibility using OpenCode tools.
      
      Check:
      1. Return window (≤ 30 days)
      2. Item not in exclusion list
      3. No fraud flags
      
      Use tools in sequence:
      - get_order_details(order_id)
      - check_exclusion_list(item_category)
      - check_fraud_history(customer_id)
      
      Return approval/denial with reasoning.
    
    tools:
      - get_order_details
      - check_exclusion_list
      - check_fraud_history
    
    parent: TriageOrchestrator
```

**Handoff from Triage**:
```
Use the 'agent handoff' command to invoke PolicyAgent:
agent handoff PolicyAgent with {
  "customer_id": "CUST-123",
  "order_id": "ORD-456",
  "requested_action": "return"
}

Wait for response:
{
  "eligible": true,
  "reason": "Within 30-day window",
  "refund_amount": "$150.00"
}
```

---

### 3. Resolution Agent (Subagent)
**Role**: Execute approved resolutions

**Implementation Pattern**:
```yaml
agents:
  ResolutionAgent:
    type: subagent
    model: gpt-4o-mini
    instructions: |
      You execute resolutions using OpenCode tools.
      
      Given policy approval, execute:
      1. If refund: call process_refund(order_id, amount)
      2. If return: call create_return_label(order_id, carrier)
      3. If replacement: call create_replacement_order(order_id)
      4. Log outcome: call log_resolution(...)
      
      Handle errors gracefully. If tool fails, escalate.
    
    tools:
      - process_refund
      - create_return_label
      - create_replacement_order
      - apply_loyalty_credit
      - log_resolution
    
    parent: TriageOrchestrator
```

**Handoff from Triage** (after Policy approval):
```
agent handoff ResolutionAgent with {
  "order_id": "ORD-456",
  "action": "refund",
  "amount": "$150.00",
  "policy_approved": true
}

Wait for response:
{
  "success": true,
  "refund_id": "REF-123456",
  "tracking": "..."
}
```

---

### 4. Communication Agent (Subagent)
**Role**: Draft and send customer-facing messages

**Implementation Pattern**:
```yaml
agents:
  CommunicationAgent:
    type: subagent
    model: gpt-4o-mini
    instructions: |
      You draft and send messages using OpenCode tools.
      
      Given the resolution action:
      1. Draft empathetic, on-brand message
      2. Personalize with customer name, order details
      3. Include tracking/return info
      4. Call send_notification(customer_id, channel, message)
      
      Follow brand voice guidelines.
    
    tools:
      - get_customer_profile
      - send_notification
      - get_brand_guidelines
    
    parent: TriageOrchestrator
```

**Handoff from Triage** (final step):
```
agent handoff CommunicationAgent with {
  "customer_id": "CUST-123",
  "order_id": "ORD-456",
  "resolution_action": "refund",
  "refund_id": "REF-123456",
  "channel": "email"
}

Response:
{
  "message_sent": true,
  "channel": "email",
  "template_used": "refund_approved"
}
```

---

### 5. Escalation Agent (Subagent)
**Role**: Handle edge cases requiring human judgment

**Implementation Pattern**:
```yaml
agents:
  EscalationAgent:
    type: subagent
    model: gpt-4o
    instructions: |
      You detect and handle edge cases.
      
      Escalate if:
      - High-value order (> $2,000)
      - Legal threat mentioned
      - Repeat customer issue
      - Emotional distress (sentiment > 0.8)
      - Fraud uncertainty
      
      Compile context bundle:
      1. Full conversation history
      2. Customer profile
      3. Policy decision (if made)
      4. Suggested resolution
      5. Priority level
      
      Call create_human_ticket(escalation_data)
    
    tools:
      - get_customer_history
      - get_order_details
      - create_human_ticket
      - log_escalation
    
    parent: TriageOrchestrator
```

**Handoff from Triage** (if edge case detected):
```
agent handoff EscalationAgent with {
  "customer_id": "CUST-123",
  "order_id": "ORD-456",
  "emotion_score": 0.85,
  "escalation_reason": "emotional_distress",
  "conversation_history": [...]
}

Response:
{
  "ticket_id": "TICKET-789",
  "priority": "urgent",
  "human_routed": true
}
```

---

### 6. Sentiment Monitor (Guardrail Agent)
**Role**: Passive monitoring for emotional distress

**Implementation Pattern**:
```yaml
agents:
  SentimentMonitor:
    type: guardrail
    model: gpt-4o-mini
    instructions: |
      You monitor incoming messages for emotional distress.
      
      Score sentiment:
      - 0.0–0.3: Neutral
      - 0.4–0.6: Mild frustration
      - 0.7–0.9: Angry, distressed
      - 0.9–1.0: Extreme distress, legal threat
      
      If score > 0.7:
        - Override triage route
        - Force escalation to EscalationAgent
        - Flag for priority handling
      
      Return:
      {
        "sentiment_score": 0.85,
        "override": true,
        "override_reason": "emotional_distress"
      }
    
    parent: TriageOrchestrator
```

---

## OpenCode Workspace Configuration

Create `opencode.jsonc` in project root:

```jsonc
{
  "agents": {
    "TriageOrchestrator": {
      "model": "gpt-4o",
      "apiEndpoint": "https://sodeom.com/apis/ai",
      "instructions": "file://./agents/triage_prompt.md",
      "subagents": ["PolicyAgent", "ResolutionAgent", "EscalationAgent"],
      "tools": ["get_customer_profile", "check_return_policy"],
      "timeout": 30
    },
    "PolicyAgent": {
      "model": "gpt-4o-mini",
      "apiEndpoint": "https://sodeom.com/apis/ai",
      "instructions": "file://./agents/policy_prompt.md",
      "parent": "TriageOrchestrator",
      "tools": ["get_order_details", "check_exclusion_list", "check_fraud_history"],
      "timeout": 10
    },
    "ResolutionAgent": {
      "model": "gpt-4o-mini",
      "apiEndpoint": "https://sodeom.com/apis/ai",
      "instructions": "file://./agents/resolution_prompt.md",
      "parent": "TriageOrchestrator",
      "tools": ["process_refund", "create_return_label", "create_replacement_order"],
      "timeout": 15
    },
    "CommunicationAgent": {
      "model": "gpt-4o-mini",
      "apiEndpoint": "https://sodeom.com/apis/ai",
      "instructions": "file://./agents/communication_prompt.md",
      "parent": "TriageOrchestrator",
      "tools": ["send_notification"],
      "timeout": 10
    },
    "EscalationAgent": {
      "model": "gpt-4o",
      "apiEndpoint": "https://sodeom.com/apis/ai",
      "instructions": "file://./agents/escalation_prompt.md",
      "parent": "TriageOrchestrator",
      "tools": ["get_customer_history", "create_human_ticket", "log_escalation"],
      "timeout": 10
    },
    "SentimentMonitor": {
      "model": "gpt-4o-mini",
      "apiEndpoint": "https://sodeom.com/apis/ai",
      "instructions": "file://./agents/sentiment_prompt.md",
      "type": "guardrail",
      "parent": "TriageOrchestrator"
    }
  },
  "tools": {
    "get_customer_profile": {
      "type": "api",
      "endpoint": "https://api.company.com/customers/{customer_id}",
      "auth": "bearer",
      "timeout": 5
    },
    "process_refund": {
      "type": "api",
      "endpoint": "https://payment-api.company.com/refunds",
      "method": "POST",
      "auth": "bearer",
      "timeout": 10
    },
    "create_return_label": {
      "type": "external_command",
      "command": "./scripts/generate_label.sh",
      "timeout": 15
    },
    "send_notification": {
      "type": "webhook",
      "url": "https://notifications.company.com/send",
      "timeout": 10
    },
    "create_human_ticket": {
      "type": "api",
      "endpoint": "https://zendesk.company.com/api/tickets",
      "method": "POST",
      "auth": "bearer",
      "timeout": 10
    }
  },
  "session": {
    "store": "redis://localhost:6379",
    "ttl": 86400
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
    }
  }
}
```

---

## CLI Usage & Slash Commands

**Invoke triage directly**:
```bash
opencode /triage "I want to return my order"
```

**View agent status**:
```bash
opencode agents list
opencode agents describe TriageOrchestrator
```

**Check session history**:
```bash
opencode sessions list
opencode sessions inspect SESSION_ID
```

**View logs**:
```bash
opencode logs tail -f
opencode logs grep "escalation"
```

**Test agent flow**:
```bash
opencode test TriageOrchestrator \
  --input "I have a damaged laptop" \
  --context '{"customer_id": "CUST-123", "order_id": "ORD-456"}'
```

---

## Tool Integration

| Tool | Type | Purpose |
|------|------|---------|
| `get_customer_profile` | API | Fetch customer history, fraud flags |
| `get_order_details` | API | Fetch order metadata, purchase date |
| `check_exclusion_list` | Database | Validate item eligibility |
| `check_fraud_history` | Database | Check chargeback count, patterns |
| `check_return_policy` | Database | Validate return window |
| `create_return_label` | External Script | Generate prepaid shipping label |
| `process_refund` | API | Issue refund to payment method |
| `create_replacement_order` | API | Clone and expedite order |
| `apply_loyalty_credit` | API | Issue account credit |
| `send_notification` | Webhook | Send email, SMS, chat |
| `create_human_ticket` | API | Route to Zendesk/Freshdesk |
| `log_resolution` | Database | Record outcome for audit |
| `log_escalation` | Database | Record escalation reason |

---

## OpenCode Advantages for This System

1. **No Cloud Lock-In**: Run agents locally or on your infrastructure
2. **Composable Agents**: Chain subagents without rewriting logic
3. **Tool Flexibility**: SSH, databases, webhooks, APIs all in one config
4. **Secure Credentials**: API keys injected at runtime, never in prompts
5. **Observability**: Full tracing with OTEL, local log storage
6. **Session Management**: Built-in session store (Redis), TTL management
7. **Fallback Handling**: Graceful degradation to human queue
8. **Custom Extensions**: Write your own guardrails or tools in Python

---

## Performance Targets

| KPI | Target | Notes |
|-----|--------|-------|
| First Response Time | < 3 seconds | Local execution |
| Full Resolution (Tier 1) | < 30 seconds | 80% of tickets |
| Automation Rate | > 80% | Human fallback |
| Return Fraud Detection | > 95% | Policy + guardrail |
| CSAT | > 4.5 / 5.0 | Post-resolution |
| Cost per Ticket | < $0.30 | LLM API only |

---

## Infrastructure & Deployment

**Local Development**:
```bash
# Install OpenCode
pip install opencode

# Initialize workspace
opencode init --name TriageDesk --template agent

# Configure agents
cp agents.yaml opencode.jsonc

# Test locally
opencode agents test --flow triage_return_happy_path

# View observability
opencode observe --dashboard
```

**Production Deployment**:
```bash
# Deploy to Kubernetes
kubectl apply -f deployment.yaml

# Configure Redis session store
export OPENCODE_SESSION_STORE=redis://redis.default:6379

# Enable tracing to Datadog
export OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4317

# Run
opencode serve --port 8080 --workers 4
```

**Docker Compose** (development):
```yaml
version: '3.8'
services:
  opencode:
    image: opencode:latest
    ports:
      - "8080:8080"
    environment:
      - OPENCODE_SESSION_STORE=redis://redis:6379
      - OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4317
    volumes:
      - ./opencode.jsonc:/app/opencode.jsonc
      - ./agents:/app/agents
  
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
  
  otel-collector:
    image: otel/opentelemetry-collector:latest
```

---

## Development Roadmap

| Phase | Duration | Deliverables |
|-------|----------|----------------|
| Phase 1 — Foundation | 2 weeks | Triage + Policy + Resolution agents, core tools |
| Phase 2 — Communication | 1 week | Communication Agent, SendGrid integration |
| Phase 3 — Escalation | 1 week | Escalation Agent, Zendesk integration |
| Phase 4 — Guardrails | 1 week | Sentiment Monitor, PII scrubber, fraud check |
| Phase 5 — Observability | 1 week | Tracing dashboard, CSAT pipeline, testing framework |
| Phase 6 — Production Hardening | 2 weeks | Load testing, chaos engineering, SLA validation |

---

## Next Steps

1. Install OpenCode: `pip install opencode`
2. Clone template: `opencode init --template agent-orchestrator`
3. Copy `opencode.jsonc` configuration to project
4. Set environment variable: `export OPENCODE_AI_ENDPOINT=https://sodeom.com/apis/ai`
5. Define agent prompts in `./agents/` directory
6. Register tools in `opencode.jsonc`
7. Test locally: `opencode agents test`
8. Deploy to production: `kubectl apply -f deployment.yaml`
9. Monitor with: `opencode observe --dashboard`

---

## Reference: OpenCode vs. Other Platforms

| Feature | OpenCode | Cloud-Only SDK |
|---------|----------|---|
| Local execution | ✅ Yes | ❌ No |
| Composable subagents | ✅ Yes | ❌ Limited |
| Tool flexibility | ✅ SSH, DB, API, Webhook | ❌ API only |
| Credential security | ✅ Runtime injection | ⚠️ In prompt |
| Session management | ✅ Redis, custom | ❌ Cloud-only |
| Observability | ✅ Local + OTEL | ❌ Vendor lock-in |
| Cost | ✅ LLM API only | ❌ + Platform fee |
| Customization | ✅ Full source control | ❌ Limited |

