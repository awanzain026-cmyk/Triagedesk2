import asyncio
import logging
import os
import re
import time
from collections import defaultdict
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request, Depends, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, HTMLResponse, RedirectResponse
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from agents import AGENTS, get_agent, list_agents
from agents.models import AgentContext
from database import init_db, get_db, User, Product, Conversation
from auth import (
    hash_password, verify_password, create_token, get_current_user, get_optional_user,
)

load_dotenv()

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")

MAX_MESSAGE_LENGTH = int(os.getenv("MAX_MESSAGE_LENGTH", "4000"))
RATE_LIMIT = int(os.getenv("RATE_LIMIT", "30"))
RATE_WINDOW = int(os.getenv("RATE_WINDOW", "60"))

FRONTEND_DIR = Path(__file__).resolve().parent / "frontend"


def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"[^\w\s-]", "", text)
    text = re.sub(r"[\s_]+", "-", text)
    return text.strip("-")[:50]


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., max_length=255)
    password: str = Field(..., min_length=6, max_length=128)
    display_name: str = Field(default="", max_length=100)
    business_name: str = Field(default="", max_length=200)
    business_description: str = Field(default="", max_length=2000)


class LoginRequest(BaseModel):
    email: str
    password: str


class ProductRequest(BaseModel):
    name: str = Field(..., max_length=200)
    description: str = Field(default="", max_length=2000)
    price: str = Field(default="", max_length=50)
    category: str = Field(default="", max_length=100)
    additional_info: str = Field(default="", max_length=5000)


class ProfileRequest(BaseModel):
    display_name: str = Field(default="", max_length=100)
    business_name: str = Field(default="", max_length=200)
    business_description: str = Field(default="", max_length=2000)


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
        return JSONResponse(status_code=429, content={"error": "rate_limit_exceeded"})
    window.append(now)
    start = time.perf_counter()
    response = await call_next(request)
    elapsed = time.perf_counter() - start
    response.headers["X-Process-Time"] = f"{elapsed:.3f}"
    return response


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    logging.info(f"Agents loaded: {', '.join(list_agents())}")
    yield


app = FastAPI(title="TriageDesk", version="2.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.middleware("http")(rate_middleware)


# ═══════════════════════════════════════════════════════════════
# STATIC FILES
# ═══════════════════════════════════════════════════════════════
def serve_page(filename: str):
    path = FRONTEND_DIR / filename
    if path.exists():
        return FileResponse(str(path))
    raise HTTPException(status_code=404, detail="Page not found")


@app.get("/", response_class=HTMLResponse)
async def landing():
    return serve_page("landing.html")


@app.get("/login", response_class=HTMLResponse)
async def login_page():
    return serve_page("login.html")


@app.get("/register", response_class=HTMLResponse)
async def register_page():
    return serve_page("register.html")


@app.get("/{name}/admin", response_class=HTMLResponse)
async def admin_page(name: str):
    return serve_page("admin.html")


@app.get("/{name}/chat", response_class=HTMLResponse)
async def chat_page(name: str):
    return serve_page("chat.html")


@app.get("/{name}/products", response_class=HTMLResponse)
async def products_page(name: str):
    return RedirectResponse(url=f"/{name}/admin", status_code=302)


# ═══════════════════════════════════════════════════════════════
# AUTH API
# ═══════════════════════════════════════════════════════════════
@app.post("/api/register")
async def register(req: RegisterRequest, db: AsyncSession = Depends(get_db)):
    slug = slugify(req.name)
    if not slug:
        raise HTTPException(400, "Invalid business name")

    existing = await db.execute(select(User).where((User.email == req.email) | (User.name == slug)))
    if existing.scalar_one_or_none():
        raise HTTPException(409, "Email or business name already taken")

    user = User(
        name=slug,
        email=req.email,
        password_hash=hash_password(req.password),
        display_name=req.display_name or req.name,
        business_name=req.business_name or req.name,
        business_description=req.business_description,
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    token = create_token(user.id, user.name)
    return {"token": token, "user": {"id": user.id, "name": user.name, "display_name": user.display_name, "email": user.email}}


@app.post("/api/login")
async def login(req: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == req.email))
    user = result.scalar_one_or_none()
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(401, "Invalid email or password")

    token = create_token(user.id, user.name)
    return {"token": token, "user": {"id": user.id, "name": user.name, "display_name": user.display_name, "email": user.email}}


@app.get("/api/me")
async def get_me(user: User = Depends(get_current_user)):
    return {"id": user.id, "name": user.name, "display_name": user.display_name, "email": user.email, "business_name": user.business_name, "business_description": user.business_description}


# ═══════════════════════════════════════════════════════════════
# PRODUCTS API
# ═══════════════════════════════════════════════════════════════
@app.get("/api/{name}/products")
async def list_products(name: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.name == name))
    owner = result.scalar_one_or_none()
    if not owner:
        raise HTTPException(404, "Business not found")
    prods = await db.execute(select(Product).where(Product.user_id == owner.id, Product.is_active.is_(True)))
    return [{"id": p.id, "name": p.name, "description": p.description, "price": p.price, "category": p.category, "additional_info": p.additional_info} for p in prods.scalars()]


@app.post("/api/{name}/products")
async def create_product(name: str, req: ProductRequest, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    if user.name != name:
        raise HTTPException(403, "Not your business")
    product = Product(user_id=user.id, name=req.name, description=req.description, price=req.price, category=req.category, additional_info=req.additional_info)
    db.add(product)
    await db.commit()
    await db.refresh(product)
    return {"id": product.id, "name": product.name}


@app.put("/api/{name}/products/{product_id}")
async def update_product(name: str, product_id: int, req: ProductRequest, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    if user.name != name:
        raise HTTPException(403, "Not your business")
    result = await db.execute(select(Product).where(Product.id == product_id, Product.user_id == user.id))
    product = result.scalar_one_or_none()
    if not product:
        raise HTTPException(404, "Product not found")
    for k, v in req.model_dump().items():
        setattr(product, k, v)
    await db.commit()
    return {"ok": True}


@app.delete("/api/{name}/products/{product_id}")
async def delete_product(name: str, product_id: int, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    if user.name != name:
        raise HTTPException(403, "Not your business")
    result = await db.execute(select(Product).where(Product.id == product_id, Product.user_id == user.id))
    product = result.scalar_one_or_none()
    if not product:
        raise HTTPException(404, "Product not found")
    product.is_active = False
    await db.commit()
    return {"ok": True}


# ═══════════════════════════════════════════════════════════════
# PROFILE API
# ═══════════════════════════════════════════════════════════════
@app.put("/api/{name}/profile")
async def update_profile(name: str, req: ProfileRequest, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    if user.name != name:
        raise HTTPException(403, "Not your business")
    user.display_name = req.display_name or user.display_name
    user.business_name = req.business_name or user.business_name
    user.business_description = req.business_description
    await db.commit()
    return {"ok": True}


@app.get("/api/{name}/stats")
async def get_stats(name: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.name == name))
    owner = result.scalar_one_or_none()
    if not owner:
        raise HTTPException(404, "Business not found")

    convs = await db.execute(select(Conversation).where(Conversation.user_id == owner.id))
    all_convs = convs.scalars().all()
    total = len(all_convs)
    resolved = sum(1 for c in all_convs if c.status == "resolved")
    escalated = sum(1 for c in all_convs if c.status == "escalated")

    prods = await db.execute(select(Product).where(Product.user_id == owner.id, Product.is_active.is_(True)))
    product_count = len(prods.scalars().all())

    return {
        "total_conversations": total,
        "resolved": resolved,
        "escalated": escalated,
        "active": total - resolved - escalated,
        "resolution_rate": round(resolved / total * 100, 1) if total else 0,
        "product_count": product_count,
    }


# ═══════════════════════════════════════════════════════════════
# CONVERSATIONS API
# ═══════════════════════════════════════════════════════════════
@app.get("/api/{name}/conversations")
async def list_conversations(name: str, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    if user.name != name:
        raise HTTPException(403, "Not your business")
    result = await db.execute(
        select(Conversation).where(Conversation.user_id == user.id).order_by(Conversation.updated_at.desc()).limit(50)
    )
    convs = result.scalars().all()
    return [
        {
            "id": c.id,
            "session_id": c.session_id,
            "customer_name": c.customer_name,
            "status": c.status,
            "needs_human_reply": c.status == "escalated",
            "message_count": len(c.messages or []),
            "last_message": (c.messages or [])[-1]["content"][:120] if c.messages else "",
            "created_at": str(c.created_at),
            "updated_at": str(c.updated_at),
        }
        for c in convs
    ]


@app.get("/api/{name}/conversations/{session_id}")
async def get_conversation(name: str, session_id: str, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    if user.name != name:
        raise HTTPException(403, "Not your business")
    result = await db.execute(select(User).where(User.name == name))
    owner = result.scalar_one_or_none()
    if not owner:
        raise HTTPException(404, "Business not found")
    result = await db.execute(select(Conversation).where(Conversation.session_id == session_id, Conversation.user_id == owner.id))
    conv = result.scalar_one_or_none()
    if not conv:
        raise HTTPException(404, "Conversation not found")
    return {"id": conv.id, "session_id": conv.session_id, "customer_name": conv.customer_name, "messages": conv.messages or [], "status": conv.status}


# ═══════════════════════════════════════════════════════════════
# CHAT API (public — for customers)
# ═══════════════════════════════════════════════════════════════
@app.post("/api/{name}/chat")
async def chat(name: str, req: OrchestrateRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.name == name))
    owner = result.scalar_one_or_none()
    if not owner:
        raise HTTPException(404, "Business not found")

    session_id = req.context.session_id or f"SESS-{os.urandom(3).hex().upper()}"

    products = await db.execute(select(Product).where(Product.user_id == owner.id, Product.is_active.is_(True)))
    product_list = products.scalars().all()
    product_context = ""
    if product_list:
        product_context = "\n\nAvailable products:\n" + "\n".join(
            f"- {p.name}: {p.description} ({p.price}) [{p.category}] {p.additional_info}"
            for p in product_list
        )

    business_context = f"\n\nBusiness: {owner.business_name or owner.name}\n{owner.business_description}{product_context}"

    triage = get_agent("triage")
    if not triage:
        raise HTTPException(500, "Triage agent not available")
    try:
        triage_result = _to_dict(await triage.process(
            message=req.message,
            context={**req.context.model_dump(), "business_context": business_context},
        ))
    except Exception as e:
        raise HTTPException(502, f"Triage failed: {e}")

    if triage_result.get("error"):
        raise HTTPException(502, f"Triage error: {triage_result['error']}")

    escalate_to_human = triage_result.get("escalate_to_human", False)
    next_agent = triage_result.get("next_agent", "")

    if escalate_to_human:
        escalation = get_agent("escalation")
        if not escalation:
            esc_result = {"error": "Escalation agent not available", "escalate": True, "priority": "normal", "reason": "Agent unavailable"}
        else:
            try:
                esc_result = _to_dict(await escalation.process(message=req.message, context={"triage": triage_result, "customer": req.context.model_dump()}))
            except Exception as e:
                esc_result = {"error": str(e), "escalate": True, "priority": "normal", "reason": str(e)}
        safe_reply = "Your request has been forwarded to our support team. We will follow up with you shortly."
        esc_note = f"ESCALATION — Reason: {esc_result.get('reason', 'N/A')} | Priority: {esc_result.get('priority', 'normal')}"
        await _save_conversation(db, owner.id, session_id, req.context.customer_id or "Customer", req.message, safe_reply, "escalated", system_note=esc_note)
        return {"triage": triage_result, "escalation": esc_result, "communication": {"body": safe_reply, "sent": True}, "pipeline": "triage -> escalation", "session_id": session_id}

    if next_agent == "PolicyAgent":
        policy = get_agent("policy")
        if not policy:
            policy_result = {"error": "Policy agent not available", "eligible": False, "reason": "Agent unavailable", "fraud_risk": "unknown", "escalate": True}
        else:
            try:
                policy_result = _to_dict(await policy.process(message=req.message, context={"triage": triage_result, **req.context.model_dump()}))
            except Exception as e:
                policy_result = {"error": str(e), "eligible": False, "reason": str(e), "fraud_risk": "unknown", "escalate": True}

        if policy_result.get("escalate") or not policy_result.get("eligible"):
            escalation = get_agent("escalation")
            if not escalation:
                esc_result = {"error": "Escalation agent not available", "escalate": True, "priority": "normal", "reason": "Agent unavailable"}
            else:
                try:
                    esc_result = _to_dict(await escalation.process(message=req.message, context={"triage": triage_result, "policy": policy_result, "customer": req.context.model_dump()}))
                except Exception as e:
                    esc_result = {"error": str(e), "escalate": True, "priority": "normal", "reason": str(e)}
            safe_reply = "Your request has been forwarded to our support team. We will follow up with you shortly."
            esc_note = f"ESCALATION — Reason: {esc_result.get('reason', 'N/A')} | Priority: {esc_result.get('priority', 'normal')}"
            await _save_conversation(db, owner.id, session_id, req.context.customer_id or "Customer", req.message, safe_reply, "escalated", system_note=esc_note)
            return {"triage": triage_result, "policy": policy_result, "escalation": esc_result, "communication": {"body": safe_reply, "sent": True}, "pipeline": "triage -> policy -> escalation", "session_id": session_id}

        resolution = get_agent("resolution")
        communication = get_agent("communication")

        async def safe_process(agent, msg, ctx):
            if not agent:
                return {"error": "Agent not available", "success": False}
            try:
                return _to_dict(await agent.process(message=msg, context=ctx))
            except Exception as e:
                return {"error": str(e), "success": False}

        resolution_result, comm_result = await asyncio.gather(
            safe_process(resolution, req.message, {"triage": triage_result, "policy": policy_result, "business_context": business_context}),
            safe_process(communication, req.message, {"triage": triage_result, "policy": {k: v for k, v in policy_result.items() if k not in ("fraud_risk",)}, "business_context": business_context}),
        )
        response_body = comm_result.get("body", "We've processed your request.")
        await _save_conversation(db, owner.id, session_id, req.context.customer_id or "Customer", req.message, response_body, "resolved")
        return {"triage": triage_result, "policy": policy_result, "resolution": resolution_result, "communication": comm_result, "pipeline": "triage -> policy -> resolution + communication", "session_id": session_id}

    communication = get_agent("communication")
    if not communication:
        comm_result = {"error": "Communication agent not available", "body": "", "channel": "", "sent": False}
    else:
        try:
            comm_result = _to_dict(await communication.process(
                message=req.message,
                context={"triage": triage_result, "business_context": business_context},
            ))
        except Exception as e:
            comm_result = {"error": str(e), "body": "", "channel": "", "sent": False}

    response_body = comm_result.get("body", "How else can I help?")
    await _save_conversation(db, owner.id, session_id, req.context.customer_id or "Customer", req.message, response_body, "resolved")
    return {"triage": triage_result, "communication": comm_result, "pipeline": f"triage -> {next_agent}", "session_id": session_id}


async def _save_conversation(db, user_id, session_id, customer_name, user_msg, ai_msg, status, system_note=None):
    result = await db.execute(select(Conversation).where(Conversation.session_id == session_id, Conversation.user_id == user_id))
    conv = result.scalar_one_or_none()
    messages = []
    if conv:
        messages = conv.messages or []
    messages.append({"role": "user", "content": user_msg, "time": str(time.time())})
    messages.append({"role": "assistant", "content": ai_msg, "time": str(time.time())})
    if system_note:
        messages.append({"role": "system", "content": system_note, "time": str(time.time())})
    if conv:
        conv.messages = messages
        conv.status = status
    else:
        db.add(Conversation(user_id=user_id, session_id=session_id, customer_name=customer_name, messages=messages, status=status))
    await db.commit()


# ═══════════════════════════════════════════════════════════════
# AGENT API (kept from v1)
# ═══════════════════════════════════════════════════════════════
@app.get("/health")
async def health():
    return {"service": "TriageDesk", "version": "2.0.0", "status": "ready", "agents": list_agents()}


@app.get("/agents")
async def list_agents_endpoint():
    return {"agents": {n: {"class": a.__class__.__name__, "model": a.model} for n, a in AGENTS.items()}}


def _to_dict(obj):
    if hasattr(obj, "model_dump"):
        return obj.model_dump()
    if isinstance(obj, dict):
        return obj
    return dict(obj)


@app.post("/orchestrate")
async def orchestrate(req: OrchestrateRequest):
    return await _run_pipeline(req.message, req.context)


@app.post("/api/{name}/orchestrate")
async def orchestrate_tenant(name: str, req: OrchestrateRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.name == name))
    owner = result.scalar_one_or_none()
    if not owner:
        raise HTTPException(404, "Business not found")
    return await _run_pipeline(req.message, req.context)


async def _run_pipeline(message: str, context: AgentContext):
    triage = get_agent("triage")
    if not triage:
        raise HTTPException(500, "Triage agent not available")
    try:
        triage_result = _to_dict(await triage.process(message=message, context=context.model_dump()))
    except Exception as e:
        raise HTTPException(502, f"Triage failed: {e}")

    if triage_result.get("error"):
        raise HTTPException(502, f"Triage error: {triage_result['error']}")

    escalate_to_human = triage_result.get("escalate_to_human", False)
    next_agent = triage_result.get("next_agent", "")

    if escalate_to_human:
        escalation = get_agent("escalation")
        if not escalation:
            esc_result = {"error": "Escalation agent not available", "escalate": True, "priority": "normal", "reason": "Agent unavailable"}
        else:
            try:
                esc_result = _to_dict(await escalation.process(message=message, context={"triage": triage_result, "customer": context.model_dump()}))
            except Exception as e:
                esc_result = {"error": str(e), "escalate": True, "priority": "normal", "reason": str(e)}
        return {"triage": triage_result, "escalation": esc_result, "pipeline": "triage -> escalation"}

    if next_agent == "PolicyAgent":
        policy = get_agent("policy")
        if not policy:
            policy_result = {"error": "Policy agent not available", "eligible": False, "reason": "Agent unavailable", "fraud_risk": "unknown", "escalate": True}
        else:
            try:
                policy_result = _to_dict(await policy.process(message=message, context={"triage": triage_result, **context.model_dump()}))
            except Exception as e:
                policy_result = {"error": str(e), "eligible": False, "reason": str(e), "fraud_risk": "unknown", "escalate": True}

        if policy_result.get("escalate") or not policy_result.get("eligible"):
            escalation = get_agent("escalation")
            if not escalation:
                esc_result = {"error": "Escalation agent not available", "escalate": True, "priority": "normal", "reason": "Agent unavailable"}
            else:
                try:
                    esc_result = _to_dict(await escalation.process(message=message, context={"triage": triage_result, "policy": policy_result, "customer": context.model_dump()}))
                except Exception as e:
                    esc_result = {"error": str(e), "escalate": True, "priority": "normal", "reason": str(e)}
            return {"triage": triage_result, "policy": policy_result, "escalation": esc_result, "pipeline": "triage -> policy -> escalation"}

        resolution = get_agent("resolution")
        communication = get_agent("communication")

        async def safe_process(agent, msg, ctx):
            if not agent:
                return {"error": "Agent not available", "success": False}
            try:
                return _to_dict(await agent.process(message=msg, context=ctx))
            except Exception as e:
                return {"error": str(e), "success": False}

        resolution_result, comm_result = await asyncio.gather(
            safe_process(resolution, message, {"triage": triage_result, "policy": policy_result}),
            safe_process(communication, message, {"triage": triage_result, "policy": policy_result}),
        )
        return {"triage": triage_result, "policy": policy_result, "resolution": resolution_result, "communication": comm_result, "pipeline": "triage -> policy -> resolution + communication"}

    communication = get_agent("communication")
    if not communication:
        comm_result = {"error": "Communication agent not available", "body": "", "channel": "", "sent": False}
    else:
        try:
            comm_result = _to_dict(await communication.process(message=message, context={"triage": triage_result}))
        except Exception as e:
            comm_result = {"error": str(e), "body": "", "channel": "", "sent": False}

    return {"triage": triage_result, "communication": comm_result, "pipeline": f"triage -> {next_agent}"}


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
