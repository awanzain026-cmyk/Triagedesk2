import asyncio
import logging
import os
import time
from collections import defaultdict
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel, Field

from agents import AGENTS, get_agent, list_agents
from agents.models import AgentContext

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)

MAX_MESSAGE_LENGTH = int(os.getenv("MAX_MESSAGE_LENGTH", "4000"))
RATE_LIMIT = int(os.getenv("RATE_LIMIT", "30"))
RATE_WINDOW = int(os.getenv("RATE_WINDOW", "60"))


class ProcessRequest(BaseModel):
    message: str = Field(..., max_length=MAX_MESSAGE_LENGTH)
    context: AgentContext = Field(default_factory=AgentContext)


class OrchestrateRequest(BaseModel):
    message: str = Field(..., max_length=MAX_MESSAGE_LENGTH)
    context: AgentContext = Field(default_factory=AgentContext)


rate_store: dict = defaultdict(list)


async def rate_middleware(request: Request, call_next):
    client_ip = request.client.host if request.client else "unknown"
    now = time.time()
    window = rate_store[client_ip]
    window[:] = [t for t in window if t > now - RATE_WINDOW]
    if len(window) >= RATE_LIMIT:
        return JSONResponse(
            status_code=429,
            content={"error": "rate_limit_exceeded", "detail": f"Max {RATE_LIMIT} requests per {RATE_WINDOW}s"},
        )
    window.append(now)
    start = time.perf_counter()
    response = await call_next(request)
    elapsed = time.perf_counter() - start
    response.headers["X-Process-Time"] = f"{elapsed:.3f}"
    response.headers["X-RateLimit-Remaining"] = str(RATE_LIMIT - len(window))
    response.headers["X-RateLimit-Window"] = str(RATE_WINDOW)
    return response


@asynccontextmanager
async def lifespan(app: FastAPI):
    logging.info(f"Agents loaded: {', '.join(list_agents())}")
    yield


app = FastAPI(
    title="TriageDesk Customer Support Orchestrator",
    description="Multi-agent system for customer support, returns, and complaints",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.middleware("http")(rate_middleware)

FRONTEND_DIR = Path(__file__).resolve().parent / "frontend"


@app.get("/health")
async def health():
    agents_status = {}
    for name, agent in AGENTS.items():
        agents_status[name] = {
            "model": agent.model,
            "status": "loaded",
        }
    return {
        "service": "TriageDesk Orchestrator",
        "version": "1.0.0",
        "status": "ready",
        "agents": agents_status,
        "uptime_seconds": time.time() - app.state._start_time if hasattr(app.state, "_start_time") else 0,
    }


@app.on_event("startup")
async def record_start():
    app.state._start_time = time.time()


@app.get("/agents")
async def list_agents_endpoint():
    agents_info = {}
    for name, agent in AGENTS.items():
        agents_info[name] = {
            "class": agent.__class__.__name__,
            "model": agent.model,
            "timeout": agent.timeout,
        }
    return {"agents": agents_info}


def _to_dict(obj):
    if hasattr(obj, "model_dump"):
        return obj.model_dump()
    if isinstance(obj, dict):
        return obj
    return dict(obj)


@app.post(
    "/agents/{agent_name}/process",
)
async def process_agent(agent_name: str, req: ProcessRequest):
    agent = get_agent(agent_name)
    if not agent:
        raise HTTPException(status_code=404, detail=f"Agent '{agent_name}' not found")
    result = _to_dict(await agent.process(
        message=req.message,
        context=req.context.model_dump(),
    ))
    if result.get("error"):
        raise HTTPException(status_code=502, detail=result["error"])
    return result



@app.post("/orchestrate")
async def orchestrate(req: OrchestrateRequest):
    triage = get_agent("triage")
    try:
        triage_result = _to_dict(await triage.process(
            message=req.message,
            context=req.context.model_dump(),
        ))
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Triage agent failed: {e}")

    if triage_result.get("error"):
        raise HTTPException(status_code=502, detail=f"Triage agent error: {triage_result['error']}")

    escalate_to_human = triage_result.get("escalate_to_human", False)
    next_agent = triage_result.get("next_agent", "")

    if escalate_to_human:
        escalation = get_agent("escalation")
        try:
            esc_result = _to_dict(await escalation.process(
                message=req.message,
                context={
                    "triage": triage_result,
                    "customer": req.context.model_dump(),
                },
            ))
        except Exception as e:
            esc_result = {"error": str(e), "escalate": True, "priority": "normal", "reason": f"Fallback: {e}", "ticket_id": ""}
        return {
            "triage": triage_result,
            "escalation": esc_result,
            "pipeline": "triage -> escalation",
        }

    if next_agent == "PolicyAgent":
        policy = get_agent("policy")
        try:
            policy_result = _to_dict(await policy.process(
                message=req.message,
                context={
                    "triage": triage_result,
                    **req.context.model_dump(),
                },
            ))
        except Exception as e:
            policy_result = {"error": str(e), "eligible": False, "reason": f"Policy check failed: {e}", "fraud_risk": "unknown", "refund_amount": "$0", "escalate": True}

        escalate = policy_result.get("escalate", False)
        eligible = policy_result.get("eligible", False)

        if escalate or not eligible:
            escalation = get_agent("escalation")
            try:
                esc_result = _to_dict(await escalation.process(
                    message=req.message,
                    context={
                        "triage": triage_result,
                        "policy": policy_result,
                        "customer": req.context.model_dump(),
                    },
                ))
            except Exception as e:
                esc_result = {"error": str(e), "escalate": True, "priority": "normal", "reason": f"Fallback: {e}", "ticket_id": ""}
            return {
                "triage": triage_result,
                "policy": policy_result,
                "escalation": esc_result,
                "pipeline": "triage -> policy -> escalation",
            }

        resolution = get_agent("resolution")
        communication = get_agent("communication")

        async def safe_process(agent, msg, ctx):
            try:
                return _to_dict(await agent.process(message=msg, context=ctx))
            except Exception as e:
                return {"error": str(e), "success": False}

        resolution_task = safe_process(
            resolution,
            req.message,
            {"triage": triage_result, "policy": policy_result},
        )
        comm_task = safe_process(
            communication,
            req.message,
            {"triage": triage_result, "policy": policy_result},
        )
        resolution_result, comm_result = await asyncio.gather(resolution_task, comm_task)

        return {
            "triage": triage_result,
            "policy": policy_result,
            "resolution": resolution_result,
            "communication": comm_result,
            "pipeline": "triage -> policy -> resolution + communication",
        }

    communication = get_agent("communication")
    try:
        comm_result = _to_dict(await communication.process(
            message=req.message,
            context={"triage": triage_result},
        ))
    except Exception as e:
        comm_result = {"error": str(e), "body": "", "channel": "", "sent": False}

    return {
        "triage": triage_result,
        "communication": comm_result,
        "pipeline": f"triage -> {next_agent}",
    }


@app.get("/")
async def serve_index():
    index = FRONTEND_DIR / "index.html"
    if FRONTEND_DIR.is_dir() and index.exists():
        return FileResponse(str(index))
    raise HTTPException(status_code=404, detail="Not found")


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
