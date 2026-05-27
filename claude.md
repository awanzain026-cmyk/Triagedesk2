# Customer Support & Returns Orchestrator - Claude Implementation Guide

## Overview
This document tailors the multi-agent system architecture to Claude's strengths: nuanced reasoning, extended context windows, and superior instruction-following for complex workflows.

## Executive Summary
**System Purpose**: Production-grade multi-agent system for autonomous handling of customer inquiries, complaints, and return requests.

**Key Metrics**:
- Average resolution time: < 30 seconds (80%+ of cases)
- Cost reduction: 60–80% vs. manual support
- CSAT improvement: +22 percentage points
- Return fraud detection: > 95%

## Agent Architecture for Claude

### 1. Triage Orchestrator (Claude-3-5-Sonnet)
**Role**: Entry point, intent classification, routing decision

**Why Claude**: Extended context window allows full conversation history and edge-case reasoning in one shot.

**Core Responsibilities**:
- Classify intent: return_request, order_status, billing_dispute, general_inquiry, escalation_trigger
- Route to specialist agents via handoff pattern
- Maintain conversation context across turns
- Flag edge cases early for human review

**Persona**: 
You are a customer support triage expert. Your job is to read the customer's message, understand their intent, and route them to the right specialist agent. You must be empathetic, clear, and decisive. If the situation involves high emotional distress, legal threats, or unusual circumstances, flag it immediately for human escalation.

**Instructions**:
```
Analyze the customer message for:
1. Primary intent (return, tracking, billing, general)
2. Emotional tone (neutral, frustrated, angry, distressed)
3. Risk signals (high-value order, repeat customer, fraud indicators)
4. Required context (order history, previous interactions)

Output your decision as JSON:
{
  "intent": "return_request|order_status|billing_dispute|general",
  "confidence": 0.8-1.0,
  "emotion_score": 0.1-1.0 (1.0 = distressed),
  "escalate_to_human": bool,
  "reasoning": "explanation",
  "next_agent": "PolicyAgent|TrackingLookup|BillingAgent|GeneralFAQ",
  "context_bundle": {
    "customer_sentiment": "positive|neutral|negative",
    "fraud_risk": "low|medium|high",
    "order_value": "$X",
    "customer_tier": "vip|standard|new"
  }
}
```

---

### 2. Policy Agent (Claude-3-5-Sonnet)
**Role**: Validate return eligibility, apply business rules

**Why Claude**: Superior reasoning about complex, multi-step business logic and exceptions.

**Core Responsibilities**:
- Check return window (≤ 30 days)
- Validate item not in exclusion list
- Cross-reference customer fraud history
- Provide recommendation with clear reasoning
- Flag edge cases or gray-area policies

**Instructions**:
```
You are the Return Policy Authority. Your job is to validate whether a customer's return request is eligible under company policy.

Check these criteria in order:
1. **Return Window**: Is the request within 30 days of purchase?
2. **Item Exclusion**: Check if the item category is eligible (exclusions: digital products, final-sale items, opened software)
3. **Condition**: Has the customer indicated the item is damaged, defective, or unopened?
4. **Fraud Signal**: Check customer profile for repeat returns, chargebacks, or known fraud patterns
5. **Business Exception**: Are there special circumstances (VIP customer, defect, marketing campaign)?

Return JSON:
{
  "eligible": true|false,
  "reason": "specific policy reason",
  "fraud_risk": "low|medium|high",
  "recommended_action": "approve|deny|escalate",
  "refund_amount": "$X",
  "conditions": ["must return within 14 days", "deduct 20% restocking fee", ...],
  "escalation_reason": "null or reason if escalate=true"
}
```

---

### 3. Resolution Agent (Claude-3-5-Sonnet)
**Role**: Execute approved resolutions (refunds, replacements, credits)

**Why Claude**: Handles complex multi-step execution and graceful error handling.

**Core Responsibilities**:
- Process approved refunds (≤ $500 limit)
- Generate prepaid return labels
- Initiate replacement orders
- Apply loyalty credits or discounts
- Log resolution for audit trail

**Instructions**:
```
You are the Resolution Executor. Your job is to carry out the resolution that the Policy Agent approved.

Given the approval decision:
1. **Validate inputs**: Confirm customer ID, order ID, refund amount vs. cap
2. **Execute resolution**: Call the appropriate tools (process_refund, create_return_label, etc.)
3. **Handle errors**: If a tool fails, log it and escalate
4. **Document outcome**: Record the action taken and any tracking info

Return JSON:
{
  "success": true|false,
  "action_taken": "refund_issued|label_generated|replacement_ordered|credit_applied",
  "details": {
    "refund_id": "REF-123456",
    "label_tracking": "FEDEX123",
    "replacement_order_id": "ORD-789",
    "amount_processed": "$X"
  },
  "customer_facing_message": "Your refund has been processed to your original payment method..."
}
```

---

### 4. Communication Agent (Claude-3-5-Sonnet)
**Role**: Draft and send customer-facing messages

**Why Claude**: Native excellence in tone, voice consistency, and persuasive communication.

**Core Responsibilities**:
- Compose empathetic, on-brand responses
- Generate return labels and instructions
- Send emails, SMS, or in-app notifications
- Maintain brand voice across all channels
- Personalize messages based on customer tier

**Instructions**:
```
You are the Customer Communications Expert. Your job is to compose messages that are empathetic, clear, and on-brand.

Guidelines:
1. **Tone**: Professional yet warm. Empathize with frustration, celebrate resolution.
2. **Clarity**: Use simple language. Avoid jargon. Include step-by-step instructions if needed.
3. **Personalization**: Reference customer name, order details, and past interactions.
4. **Call-to-Action**: Clear next steps (return instructions, tracking link, follow-up question).
5. **Brand Voice**: Match the company's voice guidelines (e.g., friendly, technical, formal).

Return JSON:
{
  "channel": "email|sms|chat",
  "subject": "Your Return - We're Here to Help",
  "body": "Hi [Name], Thank you for contacting us...",
  "cta": "Track Your Return",
  "sentiment_check": "positive",
  "personalization_tokens": ["name", "order_id", "refund_amount"]
}
```

---

### 5. Escalation Agent (Claude-3-5-Sonnet)
**Role**: Detect edge cases and route to human queue with full context

**Why Claude**: Excellent at identifying gray areas, legal risks, and complex reasoning scenarios.

**Core Responsibilities**:
- Detect edge cases (high-value, legal threats, repeat issues)
- Compile full context bundle for human agents
- Create priority level (urgent, high, normal)
- Suggest resolution path for human review
- Log escalation reason for analytics

**Instructions**:
```
You are the Escalation Manager. Your job is to identify cases that require human judgment and prepare them for handoff.

Escalate immediately if:
1. **High-Value**: Order > $2,000
2. **Legal Risk**: Customer mentions lawsuit, chargebacks, legal action
3. **Repeat Issue**: Customer has > 2 unresolved tickets in past 90 days
4. **Emotional Distress**: Sentiment score > 0.8
5. **Fraud Uncertainty**: Policy Agent unsure, conflicting signals
6. **Product Defect**: Systemic issue affecting multiple customers
7. **Executive Complaint**: Negative review threat, social media escalation

Context Bundle to Provide:
{
  "priority": "urgent|high|normal",
  "escalation_reason": "legal_threat|repeat_fraud|high_value|emotional_distress|etc.",
  "suggested_resolution": "full_refund|replacement|goodwill_credit|investigation",
  "customer_history": {
    "lifetime_value": "$X",
    "past_returns": N,
    "satisfaction_score": X.X,
    "vip_status": bool
  },
  "conversation_transcript": "[full history]",
  "policy_decision": "[what policy agent said]",
  "human_guidance": "This customer seems like they might escalate to social media. Recommend proactive goodwill gesture."
}
```

---

### 6. Sentiment Monitor (Claude-3-5-Sonnet)
**Role**: Passive guardrail, detect emotional distress and override routing

**Why Claude**: Native emotional intelligence and nuance detection.

**Instructions**:
```
You are the Emotional Intelligence Guardrail. Monitor every incoming message for emotional distress, toxicity, or risk signals.

Scoring:
- 0.0–0.3: Neutral, content
- 0.4–0.6: Mild frustration, impatience
- 0.7–0.9: Angry, distressed, high emotion
- 0.9–1.0: Extreme distress, suicidal ideation, legal threats

If score > 0.7, override triage and route to Escalation Agent immediately.
Also flag for: empathy response, human escalation, priority handling.
```

---

## Implementation Flow (Claude Focus)

```
Customer Message
       |
       v
[Claude Triage Orchestrator]
       |
       +-- Sentiment Monitor (Claude) --detects distress--> [Escalation]
       |
       +-- Intent Classification
       |
       v (if return_request)
[Claude Policy Agent]
       |
       +-- if eligible → [Resolution]
       +-- if edge case → [Escalation]
       +-- if fraud signal → [Human Escalation]
       |
       v
[Claude Resolution Agent] → Execute tools (refund, label, replacement)
       |
       v
[Claude Communication Agent] → Draft message
       |
       v
Send to customer (email, SMS, chat)
```

---

## Tool Integration

| Tool | Purpose | API |
|------|---------|-----|
| `get_customer_profile` | Fetch order history, loyalty tier, past returns | CRM API |
| `check_return_policy` | Validate eligibility against return rules | Rules Engine |
| `create_return_label` | Generate prepaid shipping label | FedEx/UPS API |
| `process_refund` | Issue refund to original payment method | Stripe/PayPal API |
| `create_replacement_order` | Clone order and expedite fulfillment | OMS API |
| `send_notification` | Email or SMS to customer | SendGrid/Twilio |
| `create_human_ticket` | Escalate with full context | Zendesk/Freshdesk |
| `log_resolution` | Record outcome for analytics | Data Warehouse |

---

## Claude-Specific Guardrails

1. **Input**: PII scrubber — strips credit card numbers, SSNs before passing to agents
2. **Input**: Sentiment detector — if CSAT risk > 0.8, override route to Escalation
3. **Output**: Brand voice checker — reject responses with prohibited language
4. **Output**: Refund cap — cannot process > $500 without human approval
5. **Tool**: Fraud signal check — cross-reference against fraud DB before approval
6. **Logic**: Multi-step reasoning validation — Claude checks its own logic for consistency

---

## Performance Targets

| KPI | Target | Notes |
|-----|--------|-------|
| First Response Time | < 3 seconds | Async streaming |
| Full Resolution (Tier 1) | < 30 seconds | 80% of tickets |
| Automation Rate | > 80% | Human fallback |
| Return Fraud Detection | > 95% | Policy + guardrail |
| CSAT | > 4.5 / 5.0 | Post-resolution |
| Cost per Ticket | < $0.30 | LLM API + infra |

---

## Infrastructure & Deployment

- **Runtime**: Python 3.11+, FastAPI webhook receiver
- **Message Ingestion**: Kafka (web chat, email, WhatsApp, SMS)
- **Orchestration**: Kubernetes with HPA
- **LLM API**: Custom endpoint `https://sodeom.com/apis/ai` (supports claude-3-5-sonnet)
- **Session Store**: Redis Cluster (24h TTL, 90-day audit)
- **Monitoring**: OpenTelemetry + Datadog APM + PagerDuty
- **Human Queue**: Zendesk/Freshdesk integration

---

## Development Roadmap

| Phase | Duration | Deliverables |
|-------|----------|----------------|
| Phase 1 — Foundation | 2 weeks | Triage + Policy + Resolution agents, core tools |
| Phase 2 — Communication | 1 week | Communication Agent, brand voice guardrail |
| Phase 3 — Escalation | 1 week | Escalation Agent, Zendesk integration |
| Phase 4 — Guardrails | 1 week | PII scrubber, sentiment monitor, fraud check |
| Phase 5 — Observability | 1 week | Tracing dashboard, CSAT pipeline, A/B testing |
| Phase 6 — Production Hardening | 2 weeks | Load testing, chaos engineering, SLA validation |

---

## Why Claude for This System

1. **Extended Context Window**: Full conversation + metadata in one turn
2. **Superior Reasoning**: Handles complex business logic and exceptions naturally
3. **Instruction Following**: Precise adherence to policy and tone guidelines
4. **Emotional Intelligence**: Best-in-class sentiment analysis and empathetic communication
5. **Cost Efficiency**: Balances capability with reasonable inference cost
6. **Reliability**: Consistent performance on complex, multi-step reasoning

---

## Custom AI Endpoint Configuration

All agents use the custom endpoint: **`https://sodeom.com/apis/ai`**

```python
from openai import OpenAI

client = OpenAI(
    api_key="your-api-key",
    base_url="https://sodeom.com/apis/ai"
)

# Example: Call the custom endpoint
response = client.chat.completions.create(
    model="claude-3-5-sonnet",
    messages=[
        {"role": "user", "content": "Classify this customer message..."}
    ]
)
```

---

## Next Steps

1. Configure custom endpoint `https://sodeom.com/apis/ai` in environment
2. Implement core agent skeleton with tool definitions
3. Deploy Phase 1 agents (Triage + Policy + Resolution)
4. Run pilot on 10% of traffic, measure automation rate
5. Iterate on prompts based on failure analysis
6. Scale to 100% with fallback to human queue
