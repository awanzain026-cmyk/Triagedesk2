# TriageDesk — AI Customer Support & Returns Orchestrator

> Production-grade multi-agent AI system that autonomously resolves 80%+ of customer support tickets in under 30 seconds.

## Live Demo
🌐 [triagedesk2.vercel.app](https://triagedesk2.vercel.app)

## Architecture
6 specialized AI agents working in sequence:
1. **Sentiment Monitor** — Detects emotional distress (CSAT risk scoring)
2. **Triage Orchestrator** — Classifies intent and routes to correct agent
3. **Policy Agent** — Validates return eligibility against 30 product rules
4. **Resolution Agent** — Executes refunds, return labels, replacements
5. **Communication Agent** — Drafts brand-voice customer responses
6. **Escalation Agent** — Human handoff with full context bundle

## Tech Stack
- **Frontend:** Next.js 14, TypeScript, Tailwind CSS, Framer Motion, Recharts
- **Backend:** Next.js API Routes, 6-Agent Pipeline
- **AI:** Sodeom API (GPT-4o)
- **Deployment:** Vercel

## Key Metrics
| Metric | Value |
|--------|-------|
| Avg Resolution Time | < 30 seconds |
| Automation Rate | > 80% |
| Cost per Ticket | $0.08 - $0.30 |
| Fraud Detection Rate | > 95% |
| CSAT Score | > 4.5/5.0 |

## Test Suite
100 test cases covering all agent scenarios — run at `/testing`

## Quick Start
```bash
cd frontend
npm install
npm run dev
```