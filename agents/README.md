# TriageDesk Agents

## Quick Start

```bash
pip install -r requirements.txt
cp .env.example .env   # edit with your AI endpoint & API key
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

OpenAPI docs: http://localhost:8000/docs

---

## API Reference

### REST Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Health check + agent list |
| `GET` | `/agents` | Agent details (model, class) |
| `POST` | `/agents/{name}/process` | Run a single agent |
| `POST` | `/orchestrate` | Full pipeline (triage → policy → resolution → communication) |

### WebSocket Endpoints

| Path | Description |
|------|-------------|
| `ws://host/ws/agents/{name}/process` | Stream results from a single agent |
| `ws://host/ws/orchestrate` | Stream each step of the full pipeline |

---

## Integration Guide

### For Backend Team (Python)

```python
from client import TriageDeskClient

client = TriageDeskClient("http://localhost:8000")

# Health check
status = await client.health()

# Run a single agent
triage_result = await client.process(
    agent_name="triage",
    message="I want to return my laptop",
    customer_id="CUST-001",
)

# Run the full orchestration pipeline
result = await client.orchestrate(
    message="I want to return my laptop",
    customer_id="CUST-001",
    order_id="ORD-123",
)

await client.close()
```

### For Backend Team (cURL)

```bash
# Single agent
curl -X POST http://localhost:8000/agents/triage/process \
  -H "Content-Type: application/json" \
  -d '{"message": "I want to return my laptop", "context": {"customer_id": "CUST-001"}}'

# Full pipeline
curl -X POST http://localhost:8000/orchestrate \
  -H "Content-Type: application/json" \
  -d '{"message": "I want to return my laptop", "context": {"customer_id": "CUST-001", "order_id": "ORD-123"}}'
```

### For Frontend Team (fetch API)

```javascript
// Single agent
const response = await fetch('http://localhost:8000/agents/triage/process', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: 'I want to return my laptop',
    context: { customer_id: 'CUST-001' }
  })
});
const data = await response.json();
```

### For Frontend Team (WebSocket)

```javascript
const ws = new WebSocket('ws://localhost:8000/ws/orchestrate');

ws.onopen = () => {
  ws.send(JSON.stringify({
    message: 'I want to return my laptop',
    context: { customer_id: 'CUST-001', order_id: 'ORD-123' }
  }));
};

ws.onmessage = (event) => {
  const step = JSON.parse(event.data);
  // step.type = "agent_result" | "orchestration_complete"
  // step.agent = "triage" | "policy" | "resolution" | "communication"
  // step.result = { ... }
  console.log(step);
};
```

---

## Input Format

All endpoints accept the same base format:

```json
{
  "message": "Customer message text",
  "context": {
    "customer_id": "CUST-001",
    "order_id": "ORD-123",
    "session_id": "SES-abc",
    "metadata": {}
  }
}
```

All fields except `message` and `context.customer_id` are optional.

---

## Output Format

### Single Agent Response

Each agent returns a typed JSON response:

| Agent | Key Fields | Description |
|-------|------------|-------------|
| **triage** | `intent`, `confidence`, `emotion_score`, `next_agent`, `escalate_to_human` | Intent classification + routing |
| **policy** | `eligible`, `reason`, `fraud_risk`, `refund_amount`, `escalate` | Return eligibility |
| **resolution** | `success`, `action_taken`, `details` | Refund/label/replacement |
| **communication** | `channel`, `body`, `attachments`, `sent` | Customer message |
| **escalation** | `escalate`, `priority`, `reason`, `ticket_id` | Human escalation |
| **sentiment** | `sentiment_score`, `override`, `override_reason` | Emotional guardrail |

### Orchestration Pipeline Response

```json
{
  "triage": { "intent": "return_request", "next_agent": "PolicyAgent", ... },
  "policy": { "eligible": true, "refund_amount": "$199.99", ... },
  "resolution": { "success": true, "action_taken": "refund_issued", ... },
  "communication": { "channel": "email", "body": "...", "sent": true },
  "pipeline": "triage -> policy -> resolution -> communication"
}
```

---

## Pipeline Flows

```
Happy path (return):
  triage -> policy (eligible) -> resolution -> communication

Escalation path (distressed customer):
  triage (sentiment > 0.7) -> escalation

Edge case (ineligible return):
  triage -> policy (denied) -> escalation

Other intents:
  triage -> TrackingLookup | BillingAgent | GeneralFAQ
```

---

## 6 Agents

| Agent | Model | Role |
|-------|-------|------|
| **Triage Orchestrator** | GPT-4o | Entry point, intent classification, routing |
| **Policy Agent** | GPT-4o-mini | Return eligibility validation |
| **Resolution Agent** | GPT-4o-mini | Execute refunds, labels, replacements |
| **Communication Agent** | GPT-4o-mini | Draft and send customer messages |
| **Escalation Agent** | GPT-4o | Edge case handling, human routing |
| **Sentiment Monitor** | GPT-4o-mini | Emotional distress guardrail |

---

## Configuration

| Env Variable | Default | Description |
|-------------|---------|-------------|
| `AI_ENDPOINT` | `https://sodeom.com/apis/ai` | LLM API endpoint |
| `AI_API_KEY` | `""` | API key |
| `PORT` | `8000` | Server port |
| `EXTERNAL_API_BASE` | `https://api.example.com` | External service base URL |

---

## Resource Links

- [Agent Architecture](ARCHITECTURE.md) — detailed agent specs
- [System Architecture](../ARCHITECTURE.md) — full system topology
- [OpenAPI Docs](http://localhost:8000/docs) — interactive API docs
- [Tests](tests/) — unit + integration tests
