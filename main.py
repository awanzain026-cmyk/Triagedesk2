import json
import logging
import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import Union

from pydantic import BaseModel

from agents import AGENTS, get_agent, list_agents
from agents.models import (
    AgentContext,
    CommunicationResult,
    EscalationResult,
    PolicyResult,
    ResolutionResult,
    SentimentResult,
    TriageResult,
)

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)


class ProcessRequest(BaseModel):
    message: str
    context: AgentContext = AgentContext()


class OrchestrateRequest(BaseModel):
    message: str
    context: AgentContext = AgentContext()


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


@app.get("/")
async def root():
    return {
        "service": "TriageDesk Orchestrator",
        "agents": list_agents(),
        "status": "ready",
        "docs": "/docs",
    }


@app.get("/agents")
async def list_agents_endpoint():
    agents_info = {}
    for name, agent in AGENTS.items():
        agents_info[name] = {
            "class": agent.__class__.__name__,
            "model": agent.model,
        }
    return {"agents": agents_info}


@app.post(
    "/agents/{agent_name}/process",
    response_model=Union[
        TriageResult,
        PolicyResult,
        ResolutionResult,
        CommunicationResult,
        EscalationResult,
        SentimentResult,
    ],
)
async def process_agent(agent_name: str, req: ProcessRequest):
    agent = get_agent(agent_name)
    if not agent:
        raise HTTPException(status_code=404, detail=f"Agent '{agent_name}' not found")
    return await agent.process(
        message=req.message,
        context=req.context.model_dump(),
    )


@app.post("/orchestrate")
async def orchestrate(req: OrchestrateRequest):
    triage = get_agent("triage")
    triage_result = await triage.process(
        message=req.message,
        context=req.context.model_dump(),
    )

    if triage_result.escalate_to_human:
        escalation = get_agent("escalation")
        esc_result = await escalation.process(
            message=req.message,
            context={
                "triage": triage_result.model_dump(),
                "customer": req.context.model_dump(),
            },
        )
        return {
            "triage": triage_result.model_dump(),
            "escalation": esc_result.model_dump(),
            "pipeline": "triage -> escalation",
        }

    if triage_result.next_agent == "PolicyAgent":
        policy = get_agent("policy")
        policy_result = await policy.process(
            message=req.message,
            context={
                "triage": triage_result.model_dump(),
                **req.context.model_dump(),
            },
        )

        if policy_result.escalate or not policy_result.eligible:
            escalation = get_agent("escalation")
            esc_result = await escalation.process(
                message=req.message,
                context={
                    "triage": triage_result.model_dump(),
                    "policy": policy_result.model_dump(),
                    "customer": req.context.model_dump(),
                },
            )
            return {
                "triage": triage_result.model_dump(),
                "policy": policy_result.model_dump(),
                "escalation": esc_result.model_dump(),
                "pipeline": "triage -> policy -> escalation",
            }

        resolution = get_agent("resolution")
        resolution_result = await resolution.process(
            message=req.message,
            context={
                "triage": triage_result.model_dump(),
                "policy": policy_result.model_dump(),
            },
        )

        communication = get_agent("communication")
        comm_result = await communication.process(
            message=req.message,
            context={
                "triage": triage_result.model_dump(),
                "policy": policy_result.model_dump(),
                "resolution": resolution_result.model_dump(),
            },
        )

        return {
            "triage": triage_result.model_dump(),
            "policy": policy_result.model_dump(),
            "resolution": resolution_result.model_dump(),
            "communication": comm_result.model_dump(),
            "pipeline": "triage -> policy -> resolution -> communication",
        }

    return {
        "triage": triage_result.model_dump(),
        "pipeline": f"triage -> {triage_result.next_agent}",
    }


@app.websocket("/ws/agents/{agent_name}/process")
async def websocket_process(websocket: WebSocket, agent_name: str):
    await websocket.accept()
    agent = get_agent(agent_name)
    if not agent:
        await websocket.send_json({"error": f"Agent '{agent_name}' not found"})
        await websocket.close()
        return

    try:
        while True:
            data = await websocket.receive_text()
            payload = json.loads(data)
            result = await agent.process(
                message=payload.get("message", ""),
                context=payload.get("context", {}),
            )
            await websocket.send_json(result.model_dump())
    except WebSocketDisconnect:
        logging.info(f"WebSocket client disconnected from {agent_name}")


@app.websocket("/ws/orchestrate")
async def websocket_orchestrate(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_text()
            payload = json.loads(data)

            triage = get_agent("triage")
            triage_result = await triage.process(
                message=payload.get("message", ""),
                context=payload.get("context", {}),
            )

            if triage_result.escalate_to_human:
                escalation = get_agent("escalation")
                esc_result = await escalation.process(
                    message=payload.get("message", ""),
                    context={
                        "triage": triage_result.model_dump(),
                        "customer": payload.get("context", {}),
                    },
                )
                await websocket.send_json(
                    {
                        "type": "orchestration_complete",
                        "triage": triage_result.model_dump(),
                        "escalation": esc_result.model_dump(),
                        "pipeline": "triage -> escalation",
                    }
                )
                continue

            await websocket.send_json(
                {
                    "type": "agent_result",
                    "agent": "triage",
                    "result": triage_result.model_dump(),
                }
            )

            if triage_result.next_agent == "PolicyAgent":
                policy = get_agent("policy")
                policy_result = await policy.process(
                    message=payload.get("message", ""),
                    context={
                        "triage": triage_result.model_dump(),
                        **payload.get("context", {}),
                    },
                )

                await websocket.send_json(
                    {
                        "type": "agent_result",
                        "agent": "policy",
                        "result": policy_result.model_dump(),
                    }
                )

                if policy_result.escalate or not policy_result.eligible:
                    escalation = get_agent("escalation")
                    esc_result = await escalation.process(
                        message=payload.get("message", ""),
                        context={
                            "triage": triage_result.model_dump(),
                            "policy": policy_result.model_dump(),
                            "customer": payload.get("context", {}),
                        },
                    )
                    await websocket.send_json(
                        {
                            "type": "orchestration_complete",
                            "triage": triage_result.model_dump(),
                            "policy": policy_result.model_dump(),
                            "escalation": esc_result.model_dump(),
                            "pipeline": "triage -> policy -> escalation",
                        }
                    )
                    continue

                resolution = get_agent("resolution")
                resolution_result = await resolution.process(
                    message=payload.get("message", ""),
                    context={
                        "triage": triage_result.model_dump(),
                        "policy": policy_result.model_dump(),
                    },
                )

                await websocket.send_json(
                    {
                        "type": "agent_result",
                        "agent": "resolution",
                        "result": resolution_result.model_dump(),
                    }
                )

                communication = get_agent("communication")
                comm_result = await communication.process(
                    message=payload.get("message", ""),
                    context={
                        "triage": triage_result.model_dump(),
                        "policy": policy_result.model_dump(),
                        "resolution": resolution_result.model_dump(),
                    },
                )

                await websocket.send_json(
                    {
                        "type": "orchestration_complete",
                        "triage": triage_result.model_dump(),
                        "policy": policy_result.model_dump(),
                        "resolution": resolution_result.model_dump(),
                        "communication": comm_result.model_dump(),
                        "pipeline": "triage -> policy -> resolution -> communication",
                    }
                )
    except WebSocketDisconnect:
        logging.info("WebSocket client disconnected from orchestration")


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
