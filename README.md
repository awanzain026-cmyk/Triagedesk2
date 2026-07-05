# TriageDesk

AI-powered 6-agent customer support system with Next.js 14 frontend and real LLM pipeline.

## Architecture

```
TriageDesk/
├── frontend/          # Next.js 14 App Router + Tailwind CSS v4 + Framer Motion
├── agents/            # 6-agent orchestration (TypeScript)
└── backend/           # FastAPI server (Python)
```

## Quick Start

```bash
# Frontend
cd frontend && npm install && npm run dev

# Backend
cd backend && pip install -r requirements.txt && uvicorn main:app --reload
```

## 6-Agent Pipeline

1. **Sentiment Monitor** — Emotional distress detection
2. **Triage Orchestrator** — Intent classification
3. **Policy Agent** — Business rules & eligibility
4. **Resolution Agent** — Action execution
5. **Communication Agent** — Customer response drafting
6. **Escalation Agent** — Human handoff coordination

## Frontend

- `/` — Marketing home with live agent demo
- `/dashboard` — Support team console

## License

MIT