# TriageDesk Quick Reference Card

## 🎯 System Overview

**TriageDesk** is a multi-agent customer support system that handles returns, complaints, and inquiries autonomously.

```
Customer Message → [Triage] → [Sentiment Check] → Route → [Specialist Agent]
                                     ↓ (distressed)
                                  [Escalate to Human]
```

---

## 🤖 Six Agents

| Agent | Role | Model | Decision |
|-------|------|-------|----------|
| **Triage** | Route messages | GPT-4o | Intent classification |
| **Policy** | Validate returns | GPT-4o-mini | Eligible? |
| **Resolution** | Execute action | GPT-4o-mini | Issue refund/label |
| **Communication** | Send messages | GPT-4o-mini | Draft email/SMS |
| **Escalation** | Handle edge cases | GPT-4o | Route to human |
| **Sentiment** | Emotional check | GPT-4o-mini | Escalate if upset |

---

## 🔧 Key Tools

| Tool | API | Purpose |
|------|-----|---------|
| `get_customer_profile` | CRM | Order history, fraud flags |
| `check_return_policy` | Rules | Window, category, conditions |
| `create_return_label` | FedEx/UPS | Prepaid shipping label |
| `process_refund` | Stripe | Issue refund |
| `send_notification` | SendGrid | Email/SMS to customer |
| `create_human_ticket` | Zendesk | Escalate to support |

---

## 📊 Performance KPIs

| Metric | Target | Notes |
|--------|--------|-------|
| Response Time | < 3 sec | First message |
| Full Resolution | < 30 sec | 80% of tickets |
| Automation | > 80% | Remaining 20% → human |
| Fraud Detection | > 95% | Policy + guardrail |
| CSAT | > 4.5 / 5.0 | Post-resolution |
| Cost | < $0.30 | Per ticket |

---

## 💰 ROI Comparison

| Metric | Before | After | Savings |
|--------|--------|-------|---------|
| Resolution Time | 2–5 days | 30 sec | 99% faster |
| Cost/Ticket | $15–$40 | $0.08–$0.30 | 95% cheaper |
| Return Fraud | 10–15% | < 2% | 87% reduction |
| Availability | 9–5 only | 24/7 | Always-on |

---

## 🚀 Quick Start (Choose One)

### Claude Implementation
```bash
# 1. Read claude.md
# 2. Configure endpoint
export AI_ENDPOINT=https://sodeom.com/apis/ai
# 3. Deploy Phase 1: Triage + Policy + Resolution
```

### Gemini Implementation
```bash
# 1. Read gemini.md
# 2. Set up function calling
# 3. Enable multimodal for damage photos
```

### OpenCode (Local-First)
```bash
# 1. Read opencode.md
# 2. Install: pip install opencode
# 3. Configure: opencode.jsonc
# 4. Run: opencode serve
```

### GitHub Copilot
```bash
# 1. Read copilot.md
# 2. Open VS Code
# 3. Ask Copilot: "Create multi-agent system"
# 4. Build iteratively with Chat
```

---

## 🔐 Environment Setup

```bash
# .env file
AI_ENDPOINT=https://sodeom.com/apis/ai
AI_API_KEY=your-key-here
REDIS_URL=redis://localhost:6379
ZENDESK_API_KEY=your-zendesk-key
STRIPE_API_KEY=your-stripe-key
SENDGRID_API_KEY=your-sendgrid-key
```

---

## 📁 File Structure

```
TriageDesk/
├── README.md              ← Start here
├── ARCHITECTURE.md        ← System design
├── ENDPOINT_CONFIG.md     ← Custom AI setup
├── claude.md              ← Claude guide
├── gemini.md              ← Gemini guide
├── opencode.md            ← OpenCode guide
├── copilot.md             ← Copilot guide
└── QUICK_REFERENCE.md     ← This file
```

---

## 🔀 Agent Flow Examples

### Example 1: Return Request (Happy Path)
```
Customer: "I want to return my laptop"
     ↓
[Triage] → Sentiment: 0.3 (neutral)
     ↓
[Policy Agent] → Window: 15 days ✓, Condition: good ✓ → APPROVED
     ↓
[Resolution] → Create label, Issue refund
     ↓
[Communication] → Send email with tracking info
     ↓
✅ RESOLVED (< 30 sec)
```

### Example 2: Angry Customer (Escalation)
```
Customer: "I'm FURIOUS! This is the WORST experience!!"
     ↓
[Sentiment Monitor] → Score: 0.9 (distressed) → ESCALATE
     ↓
[Escalation Agent] → High priority, Context bundle
     ↓
📞 HUMAN AGENT takes over
     ↓
Support team provides goodwill gesture
```

### Example 3: Edge Case (Policy Uncertain)
```
Customer: "Can I return this item from 45 days ago?"
     ↓
[Triage] → Sentiment: 0.4 (mild frustration)
     ↓
[Policy] → Outside window → Check fraud history
     ↓
Customer has high-value order ($3,500) → VIP status
     ↓
[Escalation] → Recommended: goodwill exception
     ↓
Human reviews, approves one-time exception
```

---

## ⚙️ Configuration by Platform

### Claude
```python
from openai import OpenAI
client = OpenAI(
    api_key="...",
    base_url="https://sodeom.com/apis/ai"
)
```

### Gemini
```python
import anthropic
client = anthropic.Anthropic(
    api_key="...",
    base_url="https://sodeom.com/apis/ai"
)
```

### OpenCode
```yaml
agents:
  TriageOrchestrator:
    apiEndpoint: https://sodeom.com/apis/ai
```

### Copilot
```python
client = OpenAI(
    api_key=os.getenv("AI_API_KEY"),
    base_url="https://sodeom.com/apis/ai"
)
```

---

## 📋 Decision Tree

```
Is it a return request?
├─ YES
│  ├─ Customer upset? → Escalate to human
│  ├─ Within 30 days? 
│  │  ├─ YES → Check fraud, item category
│  │  │  ├─ ELIGIBLE → Process refund/label
│  │  │  └─ NOT ELIGIBLE → Escalate
│  │  └─ NO → Escalate (exception handling)
│  └─ Value > $2000? → Escalate (high-value)
│
├─ Order tracking? → Lookup order, send tracking
├─ Billing dispute? → Review charges, issue credit
└─ General question? → FAQ agent or escalate
```

---

## 🎯 Guardrails

| Guardrail | Trigger | Action |
|-----------|---------|--------|
| **PII Scrubber** | Credit card detected | Strip before agent sees |
| **Sentiment Monitor** | Score > 0.7 | Escalate to human |
| **Brand Voice** | Prohibited language | Reject response |
| **Refund Cap** | Refund > $500 | Require human approval |
| **Fraud Signal** | Pattern detected | Flag for investigation |

---

## 📈 Metrics to Track

- **Automation Rate**: % of tickets resolved without human
- **CSAT Score**: Customer satisfaction post-resolution
- **Cost per Ticket**: LLM API cost + infra
- **Fraud Detection Rate**: % of fraudulent returns caught
- **Response Time**: Time to first message + full resolution
- **Escalation Rate**: % that need human intervention

---

## 🛠️ Troubleshooting

| Problem | Solution |
|---------|----------|
| Endpoint unreachable | Check: `https://sodeom.com/apis/ai/health` |
| 401 Unauthorized | Verify `AI_API_KEY` in environment |
| Timeout errors | Increase timeout to 60s |
| Rate limited | Implement exponential backoff |
| Agent confusion | Update system prompt, add examples |
| Low CSAT | Review escalation thresholds, improve prompts |

---

## 📞 Support Resources

- **Full Architecture**: Read [ARCHITECTURE.md](./ARCHITECTURE.md)
- **Endpoint Help**: See [ENDPOINT_CONFIG.md](./ENDPOINT_CONFIG.md)
- **Claude Guide**: [claude.md](./claude.md)
- **Gemini Guide**: [gemini.md](./gemini.md)
- **OpenCode Guide**: [opencode.md](./opencode.md)
- **Copilot Guide**: [copilot.md](./copilot.md)

---

## 🚀 6-Phase Roadmap

| Phase | Duration | Focus |
|-------|----------|-------|
| Phase 1 | 2 weeks | Foundation: Triage + Policy + Resolution |
| Phase 2 | 1 week | Communication: Email/SMS integration |
| Phase 3 | 1 week | Escalation: Human queue + context |
| Phase 4 | 1 week | Guardrails: PII, sentiment, fraud |
| Phase 5 | 1 week | Observability: Tracing, CSAT, testing |
| Phase 6 | 2 weeks | Hardening: Load test, chaos, SLA |

**Total**: 8 weeks to production-ready system

---

## ✅ Pre-Launch Checklist

- [ ] Choose platform (Claude/Gemini/OpenCode/Copilot)
- [ ] Read implementation guide
- [ ] Set up custom endpoint: `https://sodeom.com/apis/ai`
- [ ] Configure environment variables
- [ ] Implement Phase 1 agents
- [ ] Run unit tests
- [ ] Test on 10% traffic
- [ ] Monitor for 1 week
- [ ] Scale to 100%
- [ ] Celebrate! 🎉

---

**Version**: 1.0.0  
**Last Updated**: May 21, 2026  
**Status**: Ready to Build  
**Custom Endpoint**: `https://sodeom.com/apis/ai`
