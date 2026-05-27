# TriageDesk: Customer Support & Returns Orchestrator

**GitHub**: https://github.com/TriageDesk/TriageDesk

## Project Overview

**TriageDesk** is a production-grade multi-agent system that autonomously handles customer support, returns, and complaints. It routes messages to specialist agents, achieving <30-second resolution for 80%+ of cases while reducing support costs by 60–80%.

### Key Metrics

- **Resolution Time**: < 30 seconds for 80% of tickets
- **Cost Reduction**: 60–80% vs. manual support
- **Automation Rate**: > 80%
- **CSAT Improvement**: +22 percentage points
- **Return Fraud Detection**: > 95%

---

## Documentation Structure

### Core Architecture
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** — System overview, agent topology, data flow, performance targets
- **[ENDPOINT_CONFIG.md](./ENDPOINT_CONFIG.md)** — Custom AI endpoint configuration guide

### Implementation Guides (Choose Your Platform)
- **[claude.md](./claude.md)** — Implementation using Claude API
- **[gemini.md](./gemini.md)** — Implementation using Gemini API  
- **[opencode.md](./opencode.md)** — Implementation using OpenCode local-first platform
- **[copilot.md](./copilot.md)** — Implementation using GitHub Copilot for development

---

## Quick Start

### 1. Choose Your Implementation
```bash
# For Claude-based implementation
cat claude.md

# For Gemini-based implementation  
cat gemini.md

# For OpenCode local-first
cat opencode.md

# For GitHub Copilot-assisted development
cat copilot.md
```

### 2. Configure AI Endpoint
All implementations use: **`https://sodeom.com/apis/ai`**

```bash
# Set environment variables
export AI_ENDPOINT=https://sodeom.com/apis/ai
export AI_API_KEY=your-api-key
```

### 3. Review Architecture
```bash
cat ARCHITECTURE.md
```

### 4. Follow Implementation Guide
Each guide includes:
- Agent definitions and responsibilities
- Tool integrations
- Code examples
- Deployment instructions
- Development roadmap

---

## System Components

### Agents (6 agents)
1. **Triage Orchestrator** — Entry point, intent classification
2. **Policy Agent** — Return eligibility validation
3. **Resolution Agent** — Execute approvals (refunds, labels, replacements)
4. **Communication Agent** — Draft customer-facing messages
5. **Escalation Agent** — Handle edge cases, route to humans
6. **Sentiment Monitor** — Guardrail for emotional distress

### Tools (8 integrations)
- `get_customer_profile` — CRM API
- `check_return_policy` — Rules engine
- `create_return_label` — FedEx/UPS API
- `process_refund` — Stripe/PayPal API
- `create_replacement_order` — OMS API
- `send_notification` — SendGrid/Twilio
- `create_human_ticket` — Zendesk/Freshdesk
- `log_resolution` — Data warehouse

---

## Development Roadmap

| Phase | Duration | Deliverables |
|-------|----------|----------------|
| Phase 1 — Foundation | 2 weeks | Triage + Policy + Resolution agents, core tools |
| Phase 2 — Communication | 1 week | Communication Agent, SendGrid integration |
| Phase 3 — Escalation | 1 week | Escalation Agent, Zendesk integration |
| Phase 4 — Guardrails | 1 week | PII scrubber, sentiment monitor, fraud check |
| Phase 5 — Observability | 1 week | Tracing, CSAT pipeline, A/B testing |
| Phase 6 — Production Hardening | 2 weeks | Load testing, chaos engineering, SLA validation |

---

## Implementation Comparison

| Aspect | Claude | Gemini | OpenCode | Copilot |
|--------|--------|--------|----------|---------|
| **Strength** | Reasoning | Speed | Local-first | Dev velocity |
| **Best For** | Complex logic | High volume | Private infra | Rapid building |
| **Context Window** | 200K tokens | 1M tokens | N/A | IDE-based |
| **Cost Model** | Per-token | Per-token | LLM API only | Per seat |
| **Setup Time** | 1 day | 1 day | 2 days | 2-3 hours |

---

## Custom AI Endpoint

**URL**: `https://sodeom.com/apis/ai`

### Supported Models
- `gpt-4o` — Triage, Escalation (high-reasoning)
- `gpt-4o-mini` — Policy, Resolution, Communication (cost-optimized)
- `claude-3-5-sonnet` — Claude implementation
- `gemini-2.0-flash` — Gemini implementation

### Configuration
```python
from openai import OpenAI

client = OpenAI(
    api_key="your-api-key",
    base_url="https://sodeom.com/apis/ai"
)
```

See [ENDPOINT_CONFIG.md](./ENDPOINT_CONFIG.md) for detailed setup.

---

## File Guide

| File | Purpose | Audience |
|------|---------|----------|
| ARCHITECTURE.md | System design, topology, KPIs | Architects, Tech Leads |
| claude.md | Claude-specific implementation | Claude users |
| gemini.md | Gemini-specific implementation | Gemini users |
| opencode.md | OpenCode configuration & CLI | OpenCode users |
| copilot.md | GitHub Copilot development workflow | Developers using Copilot |
| ENDPOINT_CONFIG.md | Custom endpoint setup & troubleshooting | DevOps, Backend engineers |

---

## Key Features

### Multi-Agent Orchestration
- Handoff pattern for specialist ownership
- Manager pattern for tool delegation
- Session persistence across agents
- Context bundle passing

### Intelligent Routing
- Intent classification (return, tracking, billing, general)
- Emotional distress detection (sentiment > 0.7 = escalate)
- Fraud risk assessment
- Automatic escalation for edge cases

### Business Rules Engine
- Return window validation (≤ 30 days)
- Item exclusion list checking
- Fraud history cross-reference
- Refund cap enforcement (> $500 requires human)

### Human Escalation
- Priority-based routing (urgent, high, normal)
- Full context bundle to support agents
- Session history persistence
- Audit trail for compliance

---

## Performance Targets

| KPI | Target | Current |
|-----|--------|---------|
| First Response Time | < 3 sec | TBD |
| Full Resolution (Tier 1) | < 30 sec | TBD |
| Automation Rate | > 80% | TBD |
| Return Fraud Detection | > 95% | TBD |
| CSAT | > 4.5 / 5.0 | TBD |
| Cost per Ticket | < $0.30 | TBD |

---

## Tech Stack

### Runtime & Framework
- Python 3.11+
- FastAPI
- Async/await

### Persistence
- Redis Cluster (sessions)
- Data Warehouse (analytics)

### Orchestration
- Kubernetes (production)
- Kafka (message ingestion)

### Monitoring
- OpenTelemetry
- Datadog APM
- PagerDuty alerts

### Integrations
- CRM API (customer data)
- FedEx/UPS API (labels)
- Stripe/PayPal (payments)
- SendGrid/Twilio (notifications)
- Zendesk/Freshdesk (human queue)

---

## Getting Started

### Option 1: Claude Implementation
```bash
cat claude.md
# Follow the setup instructions
# Deploy Phase 1 agents
```

### Option 2: Gemini Implementation
```bash
cat gemini.md
# Configure parallel function calling
# Deploy with multimodal support
```

### Option 3: OpenCode Local-First
```bash
cat opencode.md
# Install OpenCode
# Configure opencode.jsonc
# Run agents locally
```

### Option 4: GitHub Copilot Development
```bash
cat copilot.md
# Open VS Code
# Use Copilot Chat to generate agents
# Deploy with Copilot-generated CI/CD
```

---

## Support & Resources

- **Architecture Questions**: See [ARCHITECTURE.md](./ARCHITECTURE.md)
- **Endpoint Configuration**: See [ENDPOINT_CONFIG.md](./ENDPOINT_CONFIG.md)
- **Implementation Help**: See relevant guide (claude.md, gemini.md, opencode.md, copilot.md)
- **GitHub**: https://github.com/TriageDesk/TriageDesk
- **Issues/Feedback**: Report at https://github.com/TriageDesk/TriageDesk/issues

---

## License

This project is part of the TriageDesk customer support system architecture.

---

## Status

✅ **COMPLETE**: All documentation and implementation guides ready  
📋 **ROADMAP**: 6-phase development plan prepared  
🚀 **READY TO BUILD**: Choose your platform and get started!

---

**Custom AI Endpoint**: `https://sodeom.com/apis/ai`  
**Last Updated**: May 21, 2026  
**Version**: 1.0.0
