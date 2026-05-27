# TriageDesk Agents - Gemini Implementation

## Overview

This guide shows how to implement TriageDesk agents using Gemini's real-time function calling and multimodal capabilities.

---

## Gemini-Specific Optimizations

### Advantages
- Real-time function calling (parallel API execution)
- Multimodal input (images for damage assessment)
- Sub-2-second response times
- Cost-efficient token pricing
- Streaming responses

### When to Use Gemini
- High-volume transaction processing
- Damage assessment from photos
- Parallel execution of multiple operations
- Cost-sensitive scenarios

---

## Agent Implementation with Gemini

### Base Agent Class
```python
# agents/base_agent.py
import anthropic
import os
from typing import Dict, Any, Optional
import logging

class BaseAgent:
    def __init__(self, name: str, model: str = "gemini-2.0-flash", 
                 api_endpoint: str = None):
        self.name = name
        self.model = model
        self.api_endpoint = api_endpoint or "https://sodeom.com/apis/ai"
        self.logger = logging.getLogger(name)
        
        # Initialize Gemini client
        self.client = anthropic.Anthropic(
            api_key=os.getenv("AI_API_KEY"),
            base_url=self.api_endpoint
        )
    
    async def process(self, message: str, context: Optional[Dict] = None) -> Dict[str, Any]:
        """Process input through agent"""
        self.logger.info(f"[{self.name}] Processing: {message[:50]}...")
        
        try:
            response = self.client.messages.create(
                model=self.model,
                max_tokens=1024,
                messages=[
                    {"role": "user", "content": message}
                ]
            )
            
            return {"response": response.content[0].text}
        except Exception as e:
            self.logger.error(f"Error: {e}")
            return {"error": str(e), "success": False}
```

### Triage Orchestrator with Function Calling
```python
# agents/triage_orchestrator.py
from .base_agent import BaseAgent
import json

class TriageOrchestrator(BaseAgent):
    def __init__(self, api_endpoint: str = None):
        super().__init__(
            name="TriageOrchestrator",
            model="gemini-2.0-flash",
            api_endpoint=api_endpoint
        )
    
    async def process(self, message: str, context: Optional[Dict] = None) -> Dict:
        """Classify intent with function calling"""
        
        # Define tools for function calling
        tools = [
            {
                "name": "get_customer_profile",
                "description": "Fetch customer order history and fraud flags",
                "input_schema": {
                    "type": "object",
                    "properties": {
                        "customer_id": {"type": "string"}
                    },
                    "required": ["customer_id"]
                }
            },
            {
                "name": "analyze_sentiment",
                "description": "Analyze customer sentiment (0.0-1.0)",
                "input_schema": {
                    "type": "object",
                    "properties": {
                        "text": {"type": "string"}
                    },
                    "required": ["text"]
                }
            }
        ]
        
        # Call agent with tools
        response = self.client.messages.create(
            model=self.model,
            max_tokens=1024,
            tools=tools,
            messages=[
                {
                    "role": "user",
                    "content": f"""Classify this customer message and assess sentiment:

{message}

Return JSON:
{{
  "intent": "return_request|order_status|billing_dispute|general",
  "confidence": 0.0-1.0,
  "emotion_score": 0.0-1.0,
  "next_agent": "PolicyAgent|TrackingLookup|BillingAgent"
}}"""
                }
            ]
        )
        
        # Process response
        return self._parse_response(response)
    
    def _parse_response(self, response) -> Dict:
        """Parse Gemini response"""
        content = response.content[0].text
        try:
            return json.loads(content)
        except:
            return {"response": content}
```

### Policy Agent with Multimodal Support
```python
# agents/policy_agent.py
from .base_agent import BaseAgent
import json

class PolicyAgent(BaseAgent):
    def __init__(self, api_endpoint: str = None):
        super().__init__(
            name="PolicyAgent",
            model="gemini-2.0-flash",
            api_endpoint=api_endpoint
        )
    
    async def process(self, message: str, context: Optional[Dict] = None) -> Dict:
        """Validate return eligibility with image analysis"""
        
        # Check for damage image in context
        image_url = context.get("image_url") if context else None
        
        # Build message with optional image
        content = [{"type": "text", "text": message}]
        
        if image_url:
            content.append({
                "type": "image",
                "source": {
                    "type": "url",
                    "url": image_url
                }
            })
        
        # Call Gemini with multimodal input
        response = self.client.messages.create(
            model=self.model,
            max_tokens=512,
            messages=[
                {
                    "role": "user",
                    "content": content
                }
            ]
        )
        
        return self._parse_response(response)
    
    def _parse_response(self, response) -> Dict:
        """Parse response"""
        content = response.content[0].text
        try:
            return json.loads(content)
        except:
            return {"response": content}
```

### Resolution Agent with Parallel Function Calls
```python
# agents/resolution_agent.py
from .base_agent import BaseAgent
import asyncio
import json

class ResolutionAgent(BaseAgent):
    def __init__(self, api_endpoint: str = None):
        super().__init__(
            name="ResolutionAgent",
            model="gemini-2.0-flash",
            api_endpoint=api_endpoint
        )
    
    async def process(self, message: str, context: Optional[Dict] = None) -> Dict:
        """Execute resolution with parallel operations"""
        
        # Define multiple tools for parallel execution
        tools = [
            {
                "name": "process_refund",
                "description": "Process refund to original payment",
                "input_schema": {
                    "type": "object",
                    "properties": {
                        "order_id": {"type": "string"},
                        "amount": {"type": "string"}
                    },
                    "required": ["order_id", "amount"]
                }
            },
            {
                "name": "create_return_label",
                "description": "Generate prepaid return label",
                "input_schema": {
                    "type": "object",
                    "properties": {
                        "order_id": {"type": "string"},
                        "carrier": {"type": "string"}
                    },
                    "required": ["order_id", "carrier"]
                }
            },
            {
                "name": "log_resolution",
                "description": "Log resolution for audit",
                "input_schema": {
                    "type": "object",
                    "properties": {
                        "order_id": {"type": "string"},
                        "action": {"type": "string"}
                    },
                    "required": ["order_id", "action"]
                }
            }
        ]
        
        # Call with all tools available for parallel execution
        response = self.client.messages.create(
            model=self.model,
            max_tokens=1024,
            tools=tools,
            messages=[
                {
                    "role": "user",
                    "content": message
                }
            ]
        )
        
        return self._parse_response(response)
```

---

## Streaming Responses

### Enable Streaming
```python
# agents/streaming_agent.py
from .base_agent import BaseAgent

class StreamingAgent(BaseAgent):
    async def process_streaming(self, message: str):
        """Process with streaming response"""
        
        with self.client.messages.stream(
            model=self.model,
            max_tokens=1024,
            messages=[
                {"role": "user", "content": message}
            ]
        ) as stream:
            for text in stream.text_stream:
                yield text  # Stream chunks to client
```

### Usage
```python
# In FastAPI endpoint
@app.post("/triage/stream")
async def triage_stream(message: str):
    agent = TriageOrchestrator()
    
    async def event_generator():
        async for chunk in agent.process_streaming(message):
            yield f"data: {chunk}\n\n"
    
    return StreamingResponse(event_generator(), media_type="text/event-stream")
```

---

## Function Calling Pattern

### Tool Execution Flow
```python
# agents/function_caller.py
import json

class FunctionCaller:
    def __init__(self, agent):
        self.agent = agent
        self.tools = {
            "get_customer_profile": self.get_customer_profile,
            "process_refund": self.process_refund,
            "create_return_label": self.create_return_label,
        }
    
    async def execute_function(self, function_name: str, arguments: Dict):
        """Execute tool function"""
        if function_name not in self.tools:
            raise ValueError(f"Unknown function: {function_name}")
        
        return await self.tools[function_name](**arguments)
    
    async def get_customer_profile(self, customer_id: str):
        """Fetch customer profile"""
        # Call API
        pass
    
    async def process_refund(self, order_id: str, amount: str):
        """Process refund"""
        # Call payment API
        pass
    
    async def create_return_label(self, order_id: str, carrier: str = "fedex"):
        """Create return label"""
        # Call shipping API
        pass
```

---

## Multimodal Image Analysis

### Damage Assessment
```python
# agents/image_analyzer.py
from .base_agent import BaseAgent

class DamageAssessment(BaseAgent):
    async def analyze_damage(self, image_url: str) -> Dict:
        """Analyze damage severity from image"""
        
        response = self.client.messages.create(
            model="gemini-2.0-flash",
            max_tokens=256,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": """Analyze this image and assess damage severity:
- none: Item appears perfect
- minor: Small cosmetic damage, fully functional
- major: Significant damage, may affect functionality
- defective: Non-functional or hazardous

Return JSON:
{
  "damage_level": "none|minor|major|defective",
  "description": "brief description",
  "confidence": 0.0-1.0
}"""
                        },
                        {
                            "type": "image",
                            "source": {
                                "type": "url",
                                "url": image_url
                            }
                        }
                    ]
                }
            ]
        )
        
        return json.loads(response.content[0].text)
```

---

## Cost Optimization

### Token Counting
```python
# agents/cost_optimizer.py
from anthropic import Anthropic

def estimate_cost(prompt: str, model: str = "gemini-2.0-flash"):
    """Estimate API cost"""
    client = Anthropic(base_url="https://sodeom.com/apis/ai")
    
    # Gemini pricing (approx)
    # Input: $0.075 / 1M tokens
    # Output: $0.30 / 1M tokens
    
    input_tokens = len(prompt.split())
    input_cost = (input_tokens / 1000000) * 0.075
    
    # Estimate output (assume 50% of input)
    output_tokens = input_tokens // 2
    output_cost = (output_tokens / 1000000) * 0.30
    
    return {
        "input_tokens": input_tokens,
        "output_tokens": output_tokens,
        "input_cost": input_cost,
        "output_cost": output_cost,
        "total_cost": input_cost + output_cost
    }
```

### Caching Strategy
```python
# agents/caching.py
import redis
import json

class AgentCache:
    def __init__(self, redis_url="redis://localhost:6379"):
        self.redis = redis.from_url(redis_url)
    
    async def cache_agent_response(self, agent_name: str, input_hash: str, 
                                   response: Dict, ttl: int = 3600):
        """Cache agent response"""
        key = f"agent:{agent_name}:{input_hash}"
        self.redis.setex(key, ttl, json.dumps(response))
    
    async def get_cached_response(self, agent_name: str, input_hash: str):
        """Get cached response"""
        key = f"agent:{agent_name}:{input_hash}"
        cached = self.redis.get(key)
        return json.loads(cached) if cached else None
```

---

## Performance Tuning

### Parallel Execution
```python
# agents/parallel_executor.py
import asyncio

class ParallelExecutor:
    def __init__(self, agents: Dict):
        self.agents = agents
    
    async def execute_agents_parallel(self, message: str, agent_names: List[str]):
        """Execute multiple agents in parallel"""
        tasks = [
            self.agents[name].process(message)
            for name in agent_names
        ]
        
        results = await asyncio.gather(*tasks)
        return dict(zip(agent_names, results))
    
    async def execute_tools_parallel(self, tools: List[Dict]):
        """Execute multiple tools in parallel"""
        tasks = [
            self._call_tool(tool)
            for tool in tools
        ]
        
        return await asyncio.gather(*tasks)
    
    async def _call_tool(self, tool: Dict):
        """Call a single tool"""
        # Implementation
        pass
```

---

## Testing with Gemini

### Unit Tests
```python
# agents/tests/test_gemini_agents.py
import pytest
from agents import TriageOrchestrator, PolicyAgent

@pytest.mark.asyncio
async def test_triage_with_gemini():
    agent = TriageOrchestrator(
        api_endpoint="https://sodeom.com/apis/ai"
    )
    
    result = await agent.process("I want to return my laptop")
    
    assert "intent" in result
    assert result["intent"] in ["return_request", "order_status", "general"]

@pytest.mark.asyncio
async def test_damage_assessment():
    from agents.image_analyzer import DamageAssessment
    
    analyzer = DamageAssessment()
    result = await analyzer.analyze_damage("https://example.com/damage.jpg")
    
    assert "damage_level" in result
    assert result["damage_level"] in ["none", "minor", "major", "defective"]
```

---

## Deployment Configuration

### Environment Variables
```bash
AI_ENDPOINT=https://sodeom.com/apis/ai
AI_API_KEY=your-gemini-api-key
AGENT_TIMEOUT=10
AGENT_RETRIES=3
REDIS_URL=redis://localhost:6379
```

### Docker Compose
```yaml
# docker-compose.yml
version: '3.8'
services:
  agents:
    build: .
    ports:
      - "8080:8080"
    environment:
      - AI_ENDPOINT=https://sodeom.com/apis/ai
      - AI_API_KEY=${AI_API_KEY}
      - REDIS_URL=redis://redis:6379
    depends_on:
      - redis
  
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
```

---

## Best Practices

1. **Use Function Calling**: Let Gemini call tools in parallel
2. **Enable Streaming**: For faster user experience
3. **Cache Responses**: Reduce API calls, improve latency
4. **Parallel Execution**: Process multiple agents simultaneously
5. **Cost Monitoring**: Track token usage and costs
6. **Error Handling**: Implement retry logic with exponential backoff

---

## Quick Reference

| Feature | Implementation |
|---------|---|
| Basic Agent | `BaseAgent` class |
| Function Calling | `tools` parameter in `client.messages.create` |
| Multimodal | Image in `content` array |
| Streaming | `client.messages.stream()` |
| Parallel | `asyncio.gather(*tasks)` |
| Caching | Redis with TTL |
| Cost | Token counting utility |

---

**Version**: 1.0.0  
**Last Updated**: May 21, 2026  
**Status**: Production Ready
