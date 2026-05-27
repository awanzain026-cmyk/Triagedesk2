# TriageDesk Backend - OpenCode Implementation

## Overview

This guide shows how to build and deploy the backend orchestration system using OpenCode's local-first development model, MCP servers, and multi-agent patterns.

---

## Project Setup with OpenCode

### Directory Structure
```
backend/
├── .opencode/
│   ├── agents.yml
│   ├── config.yml
│   ├── environment.yml
│   └── skills.yml
├── opencode.json
├── src/
│   ├── api/
│   │   ├── __init__.py
│   │   ├── app.py
│   │   ├── routes.py
│   │   ├── middleware.py
│   │   └── handlers.py
│   ├── orchestration/
│   │   ├── __init__.py
│   │   ├── orchestrator.py
│   │   ├── agents.py
│   │   ├── handoff.py
│   │   └── context.py
│   ├── tools/
│   │   ├── __init__.py
│   │   ├── registry.py
│   │   ├── zendesk.py
│   │   ├── stripe.py
│   │   └── shipping.py
│   ├── storage/
│   │   ├── __init__.py
│   │   ├── redis_session.py
│   │   ├── audit_log.py
│   │   └── db_client.py
│   ├── monitoring/
│   │   ├── __init__.py
│   │   ├── metrics.py
│   │   ├── logging.py
│   │   └── tracing.py
│   └── config.py
├── tests/
│   ├── test_api.py
│   ├── test_orchestration.py
│   ├── test_tools.py
│   └── fixtures.py
├── requirements.txt
├── Dockerfile
└── docker-compose.yml
```

### OpenCode Configuration
```json
{
  "name": "triagedesk-backend",
  "version": "1.0.0",
  "type": "backend",
  "runtime": "python:3.11",
  "entrypoint": "python src/api/app.py",
  "agents": {
    "orchestration_agent": {
      "type": "multi-agent",
      "role": "Orchestrates backend workflow",
      "tools": [
        "execute_agent",
        "manage_session",
        "call_tool",
        "log_decision"
      ]
    },
    "api_agent": {
      "type": "single-agent",
      "role": "Handles API requests",
      "tools": ["validate_request", "route_request", "format_response"]
    }
  },
  "mcp_servers": {
    "redis_mcp": {
      "type": "redis",
      "host": "localhost",
      "port": 6379,
      "tools": ["get", "set", "expire", "del"]
    },
    "postgres_mcp": {
      "type": "postgres",
      "host": "localhost",
      "port": 5432,
      "database": "triagedesk",
      "tools": ["query", "insert", "update", "delete"]
    }
  },
  "environment": {
    "AI_ENDPOINT": "https://sodeom.com/apis/ai",
    "AI_API_KEY": "${AI_API_KEY}",
    "REDIS_URL": "redis://localhost:6379",
    "DATABASE_URL": "postgresql://user:password@localhost/triagedesk",
    "LOG_LEVEL": "INFO"
  }
}
```

---

## API Server with OpenCode

### FastAPI Application
```python
# File: src/api/app.py

from fastapi import FastAPI, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.authentication import AuthenticationMiddleware
import os
from src.config import settings
from src.api.routes import router
from src.api.middleware import (
    AuthMiddleware,
    RateLimitMiddleware,
    LoggingMiddleware
)
from src.orchestration.orchestrator import Orchestrator
from src.storage.redis_session import RedisSessionStore

# Initialize FastAPI
app = FastAPI(
    title="TriageDesk Backend API",
    description="Multi-agent customer support orchestration",
    version="1.0.0"
)

# Add middleware
app.add_middleware(LoggingMiddleware)
app.add_middleware(RateLimitMiddleware)
app.add_middleware(AuthMiddleware)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# Initialize services
session_store = RedisSessionStore(url=settings.redis_url)
orchestrator = Orchestrator(
    ai_endpoint=settings.ai_endpoint,
    ai_api_key=settings.ai_api_key
)

# Register routes
app.include_router(router)

@app.on_event("startup")
async def startup():
    """Initialize services on startup"""
    await session_store.connect()
    await orchestrator.initialize()

@app.on_event("shutdown")
async def shutdown():
    """Clean up on shutdown"""
    await session_store.disconnect()
    await orchestrator.cleanup()

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        workers=4,
        loop="uvloop"
    )
```

### Routes Definition
```python
# File: src/api/routes.py

from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import Optional
import uuid
from src.orchestration.orchestrator import orchestrator
from src.storage.redis_session import session_store

router = APIRouter(prefix="/api", tags=["chat"])

class ChatRequest(BaseModel):
    """Customer message request"""
    text: str
    customer_id: Optional[str] = None
    order_id: Optional[str] = None
    session_id: Optional[str] = None

class ChatResponse(BaseModel):
    """Agent response"""
    session_id: str
    status: str
    message: str
    next_steps: Optional[list] = None
    requires_escalation: bool = False

@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest, background_tasks: BackgroundTasks):
    """Process customer message through orchestration workflow"""
    
    # Get or create session
    session_id = request.session_id or str(uuid.uuid4())
    session = await session_store.get(session_id)
    
    if not session:
        session = {
            "session_id": session_id,
            "customer_id": request.customer_id,
            "order_id": request.order_id,
            "conversation_history": [],
            "context": {}
        }
    
    # Execute orchestration
    result = await orchestrator.execute_workflow(
        message=request.text,
        session=session
    )
    
    # Save session in background
    background_tasks.add_task(session_store.save, session_id, session)
    
    return ChatResponse(
        session_id=session_id,
        status=result.get("status", "processing"),
        message=result.get("message", ""),
        next_steps=result.get("next_steps"),
        requires_escalation=result.get("escalate", False)
    )

@router.get("/session/{session_id}")
async def get_session(session_id: str):
    """Retrieve session details"""
    session = await session_store.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session

@router.ws("/ws/{session_id}")
async def websocket_endpoint(websocket, session_id: str):
    """WebSocket for real-time streaming responses"""
    await websocket.accept()
    
    try:
        while True:
            # Receive message
            data = await websocket.receive_json()
            
            # Process through orchestration
            async for chunk in orchestrator.stream_workflow(
                data["message"],
                session_id
            ):
                await websocket.send_json({
                    "type": "chunk",
                    "data": chunk
                })
            
            # Send completion
            await websocket.send_json({"type": "done"})
    
    except WebSocketDisconnect:
        print(f"Client {session_id} disconnected")
```

---

## Orchestration Engine with OpenCode

### Orchestrator Class
```python
# File: src/orchestration/orchestrator.py

from src.orchestration.agents import (
    TriageOrchestrator,
    PolicyAgent,
    ResolutionAgent,
    CommunicationAgent,
    EscalationAgent,
    SentimentMonitor
)
from src.orchestration.handoff import HandoffEngine
from src.monitoring.logging import logger
import asyncio

class Orchestrator:
    """Main orchestration engine"""
    
    def __init__(self, ai_endpoint: str, ai_api_key: str):
        self.ai_endpoint = ai_endpoint
        self.ai_api_key = ai_api_key
        
        # Initialize agents
        self.triage = TriageOrchestrator(ai_endpoint, ai_api_key)
        self.policy = PolicyAgent(ai_endpoint, ai_api_key)
        self.resolution = ResolutionAgent(ai_endpoint, ai_api_key)
        self.communication = CommunicationAgent(ai_endpoint, ai_api_key)
        self.escalation = EscalationAgent(ai_endpoint, ai_api_key)
        self.sentiment = SentimentMonitor(ai_endpoint, ai_api_key)
        
        # Initialize handoff engine
        self.handoff = HandoffEngine()
    
    async def execute_workflow(self, message: str, session: dict) -> dict:
        """Execute complete workflow with agent handoffs"""
        
        current_agent = self.triage
        agent_name = "TriageOrchestrator"
        
        while True:
            # Set timeout for agent
            timeout = self.get_agent_timeout(agent_name)
            
            try:
                # Execute agent
                result = await asyncio.wait_for(
                    current_agent.process(message, session),
                    timeout=timeout
                )
                
                # Log execution
                logger.info(f"Agent {agent_name} completed", extra={
                    "agent": agent_name,
                    "duration": result.get("duration"),
                    "status": result.get("status")
                })
                
                # Update session
                session["conversation_history"].append({
                    "agent": agent_name,
                    "response": result,
                    "timestamp": datetime.utcnow().isoformat()
                })
                
                # Determine next agent
                next_agent_name = self.handoff.get_next_agent(
                    agent_name,
                    result
                )
                
                if next_agent_name == "END":
                    return self.format_response(result, session)
                
                # Get next agent instance
                current_agent = self.get_agent(next_agent_name)
                agent_name = next_agent_name
            
            except asyncio.TimeoutError:
                logger.error(f"Agent {agent_name} timed out")
                return {
                    "status": "escalated",
                    "message": "Request is taking longer than expected",
                    "escalate": True
                }
    
    async def stream_workflow(self, message: str, session_id: str):
        """Stream workflow results in real-time"""
        session = await session_store.get(session_id)
        
        # Execute workflow with streaming
        async for chunk in self._stream_agents(message, session):
            yield chunk
    
    async def _stream_agents(self, message: str, session: dict):
        """Stream agent responses"""
        current_agent = self.triage
        
        while True:
            async for chunk in current_agent.stream(message, session):
                yield chunk
            
            # Get final result for routing
            result = await current_agent.get_result()
            next_agent = self.handoff.get_next_agent(
                current_agent.name,
                result
            )
            
            if next_agent == "END":
                break
            
            current_agent = self.get_agent(next_agent)
    
    def get_agent_timeout(self, agent_name: str) -> int:
        """Get timeout for agent"""
        timeouts = {
            "TriageOrchestrator": 30,
            "PolicyAgent": 10,
            "ResolutionAgent": 15,
            "CommunicationAgent": 10,
            "EscalationAgent": 10,
            "SentimentMonitor": 5
        }
        return timeouts.get(agent_name, 30)
    
    def get_agent(self, agent_name: str):
        """Get agent by name"""
        agents = {
            "TriageOrchestrator": self.triage,
            "PolicyAgent": self.policy,
            "ResolutionAgent": self.resolution,
            "CommunicationAgent": self.communication,
            "EscalationAgent": self.escalation,
            "SentimentMonitor": self.sentiment
        }
        return agents.get(agent_name)
    
    def format_response(self, result: dict, session: dict) -> dict:
        """Format final response"""
        return {
            "status": result.get("status", "completed"),
            "message": result.get("message", ""),
            "next_steps": result.get("next_steps"),
            "escalate": result.get("escalate", False),
            "session_context": session.get("context")
        }
    
    async def initialize(self):
        """Initialize orchestrator on startup"""
        logger.info("Orchestrator initializing")
    
    async def cleanup(self):
        """Clean up on shutdown"""
        logger.info("Orchestrator shutting down")

# Global instance
orchestrator = None

def get_orchestrator():
    return orchestrator
```

---

## Tool Integration Layer

### Tool Registry
```python
# File: src/tools/registry.py

from typing import Dict, Callable
import asyncio
from tenacity import retry, stop_after_attempt, wait_exponential
from src.monitoring.logging import logger

class ToolRegistry:
    """Registry for all external tools"""
    
    def __init__(self):
        self.tools: Dict[str, Callable] = {}
        self._register_tools()
    
    def _register_tools(self):
        """Register all available tools"""
        from src.tools.zendesk import ZendeskClient
        from src.tools.stripe import StripeClient
        from src.tools.shipping import ShippingClient
        from src.tools.sendgrid import SendGridClient
        
        zendesk = ZendeskClient()
        stripe = StripeClient()
        shipping = ShippingClient()
        sendgrid = SendGridClient()
        
        self.tools = {
            "get_customer_profile": zendesk.get_customer,
            "process_refund": stripe.process_refund,
            "create_return_label": shipping.create_label,
            "send_notification": sendgrid.send_email,
            "check_fraud_flags": zendesk.check_fraud,
            "get_order_history": zendesk.get_orders,
            "update_return_status": zendesk.update_return,
            "create_escalation_ticket": zendesk.create_ticket
        }
    
    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=2, max=10)
    )
    async def execute(self, tool_name: str, params: dict) -> dict:
        """Execute tool with retry"""
        
        if tool_name not in self.tools:
            raise ValueError(f"Unknown tool: {tool_name}")
        
        tool = self.tools[tool_name]
        
        try:
            result = await tool(**params)
            
            logger.info(f"Tool {tool_name} succeeded", extra={
                "tool": tool_name,
                "params": params
            })
            
            return result
        
        except Exception as e:
            logger.error(f"Tool {tool_name} failed", extra={
                "tool": tool_name,
                "error": str(e)
            })
            raise

# Global registry
tool_registry = ToolRegistry()
```

---

## Session Management

### Redis Session Store
```python
# File: src/storage/redis_session.py

import redis.asyncio as redis
import json
from datetime import datetime

class RedisSessionStore:
    """Redis-based session storage"""
    
    def __init__(self, url: str = "redis://localhost:6379"):
        self.url = url
        self.redis = None
    
    async def connect(self):
        """Connect to Redis"""
        self.redis = await redis.from_url(self.url)
    
    async def disconnect(self):
        """Disconnect from Redis"""
        await self.redis.close()
    
    async def get(self, session_id: str) -> dict:
        """Retrieve session"""
        data = await self.redis.get(f"session:{session_id}")
        return json.loads(data) if data else None
    
    async def save(self, session_id: str, session: dict, ttl: int = 86400):
        """Save session with TTL"""
        await self.redis.setex(
            f"session:{session_id}",
            ttl,  # 24 hours default
            json.dumps(session, default=str)
        )
    
    async def extend_ttl(self, session_id: str, ttl: int = 86400):
        """Extend session TTL"""
        await self.redis.expire(f"session:{session_id}", ttl)
    
    async def delete(self, session_id: str):
        """Delete session"""
        await self.redis.delete(f"session:{session_id}")
    
    async def archive(self, session_id: str, session: dict):
        """Archive to long-term storage (90 days)"""
        await self.redis.setex(
            f"audit:{session_id}",
            7776000,  # 90 days
            json.dumps(session, default=str)
        )

# Global instance
session_store = None

def get_session_store():
    return session_store
```

---

## Docker Deployment

### Dockerfile
```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    redis-tools \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY src/ ./src/
COPY .opencode/ ./.opencode/

ENV PYTHONUNBUFFERED=1
ENV AI_ENDPOINT=https://sodeom.com/apis/ai

EXPOSE 8000

CMD ["python", "src/api/app.py"]
```

### Docker Compose
```yaml
version: '3.8'

services:
  backend:
    build: .
    ports:
      - "8000:8000"
    environment:
      AI_ENDPOINT: https://sodeom.com/apis/ai
      AI_API_KEY: ${AI_API_KEY}
      REDIS_URL: redis://redis:6379
      DATABASE_URL: postgresql://user:password@db:5432/triagedesk
      LOG_LEVEL: INFO
    depends_on:
      - redis
      - db
    volumes:
      - .:/app

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  db:
    image: postgres:15-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
      POSTGRES_DB: triagedesk
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

---

## Performance Optimization

### Connection Pooling
```python
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.pool import NullPool, QueuePool

# Database connection pool
db_engine = create_async_engine(
    settings.database_url,
    echo=False,
    poolclass=QueuePool,
    pool_size=20,
    max_overflow=40,
    pool_pre_ping=True
)

# Redis connection pool (built-in to redis-py)
redis_client = redis.ConnectionPool.from_url(
    settings.redis_url,
    max_connections=50
)
```

### Caching Strategy
```python
from functools import wraps
import json

def cache_result(ttl: int = 3600):
    """Decorator for caching function results"""
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            # Create cache key
            cache_key = f"{func.__name__}:{json.dumps({**kwargs, 'args': args}, default=str)}"
            
            # Check cache
            cached = await session_store.redis.get(cache_key)
            if cached:
                return json.loads(cached)
            
            # Execute function
            result = await func(*args, **kwargs)
            
            # Cache result
            await session_store.redis.setex(
                cache_key,
                ttl,
                json.dumps(result, default=str)
            )
            
            return result
        return wrapper
    return decorator
```

---

## Testing

### Test Setup
```python
# File: tests/conftest.py

import pytest
from unittest.mock import AsyncMock, patch
from src.api.app import app
from src.storage.redis_session import RedisSessionStore
from src.orchestration.orchestrator import Orchestrator

@pytest.fixture
async def test_app():
    """Test FastAPI app"""
    return app

@pytest.fixture
async def test_orchestrator():
    """Test orchestrator with mocked clients"""
    with patch('src.orchestration.orchestrator.OpenAI'):
        return Orchestrator(
            ai_endpoint="https://test.example.com",
            ai_api_key="test-key"
        )

@pytest.fixture
async def test_session():
    """Test session data"""
    return {
        "session_id": "test-123",
        "customer_id": "CUST-456",
        "conversation_history": [],
        "context": {}
    }
```

---

## Version & Status

- **Version**: 1.0.0
- **Last Updated**: May 21, 2026
- **Status**: Production Ready
- **Custom Endpoint**: https://sodeom.com/apis/ai
