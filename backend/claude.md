# TriageDesk Backend - Claude Implementation

## Overview

This guide shows how to implement the backend using Claude's strengths: complex reasoning, extended thinking, multi-turn conversations, and nuanced decision-making for sophisticated business logic.

---

## Why Claude for Backend

### Advantages
- **Reasoning**: Extended thinking for complex policies
- **Context**: Handles 200K token context for full conversation history
- **Nuance**: Better judgment on edge cases
- **Safety**: Built-in guardrails for sensitive decisions
- **Reliability**: Lower hallucination rate on facts
- **Agent Cooperation**: Superior multi-agent coordination

### Use Cases
- Policy evaluation (complex eligibility rules)
- Fraud detection (pattern analysis)
- Escalation decisions (nuanced judgment)
- Resolution orchestration (complex workflows)

---

## Custom Endpoint Setup

### Claude Client Configuration
```python
# File: src/claude_backend.py

from anthropic import Anthropic
import os
import json

class ClaudeBackendClient:
    """Claude client configured for custom endpoint"""
    
    def __init__(self, endpoint: str, api_key: str):
        self.endpoint = endpoint  # https://sodeom.com/apis/ai
        self.api_key = api_key
        
        # Initialize Anthropic client (supports custom endpoints)
        self.client = Anthropic(
            api_key=api_key,
            base_url=f"{endpoint}/v1"  # Custom endpoint
        )
    
    async def create_message(self, messages: list, model: str = "claude-3-5-sonnet",
                            tools: list = None, thinking: dict = None, **kwargs):
        """Create message with optional extended thinking"""
        
        params = {
            "model": model,
            "messages": messages,
            "max_tokens": kwargs.get("max_tokens", 4096),
            "tools": tools or [],
            "temperature": kwargs.get("temperature", 0.7)
        }
        
        # Add extended thinking if needed
        if thinking:
            params["thinking"] = thinking
        
        return await self.client.messages.create(**params)

# Initialize
claude_client = ClaudeBackendClient(
    endpoint=os.getenv("AI_ENDPOINT", "https://sodeom.com/apis/ai"),
    api_key=os.getenv("AI_API_KEY")
)
```

---

## Extended Thinking for Complex Decisions

### Policy Agent with Reasoning
```python
# File: src/agents/claude_policy.py

import json
from src.claude_backend import claude_client

class ClaudePolicyAgent:
    """Policy validation agent with extended thinking"""
    
    def __init__(self):
        self.model = "claude-3-5-sonnet"
        self.timeout = 15  # 15 seconds for reasoning
    
    async def process(self, message: str, context: dict = None) -> dict:
        """Evaluate return eligibility with reasoning"""
        
        # Build comprehensive prompt
        prompt = self._build_policy_prompt(message, context)
        
        try:
            # Call with extended thinking
            response = await claude_client.create_message(
                messages=[{"role": "user", "content": prompt}],
                model=self.model,
                max_tokens=4096,
                thinking={
                    "type": "enabled",
                    "budget_tokens": 3000  # Allow extended reasoning
                },
                temperature=0.3  # Lower temp for consistency
            )
            
            # Extract thinking and response
            thinking_block = None
            response_block = None
            
            for block in response.content:
                if block.type == "thinking":
                    thinking_block = block.thinking
                elif block.type == "text":
                    response_block = block.text
            
            # Parse response
            import re
            json_match = re.search(r'\{.*\}', response_block, re.DOTALL)
            if json_match:
                result = json.loads(json_match.group())
            else:
                result = {"response": response_block}
            
            # Add reasoning trace for audit
            result["reasoning"] = thinking_block
            
            return result
        
        except Exception as e:
            return {
                "error": str(e),
                "eligible": False,
                "escalate": True
            }
    
    def _build_policy_prompt(self, message: str, context: dict = None) -> str:
        """Build comprehensive policy evaluation prompt"""
        
        context = context or {}
        order_id = context.get("order_id", "")
        customer_id = context.get("customer_id", "")
        
        return f"""You are a policy evaluation agent for an e-commerce return system. 
Evaluate return eligibility based on the following comprehensive rules:

RETURN POLICY RULES:
1. Time window: Returns accepted within 30 days of purchase
2. Product condition: Item must be unused, undamaged, with original packaging
3. Exclusions: Electronics after 15 days, perishables, custom items
4. Fraud checks: Flag if customer has >2 chargebacks in 90 days
5. Lifetime limits: Max $5000 returns per customer per year
6. Account status: Must have active account, no pending disputes

CUSTOMER CONTEXT:
- Customer ID: {customer_id}
- Order ID: {order_id}
- Days since purchase: {context.get('days_since_purchase', 'unknown')}
- Previous returns: {context.get('previous_returns', 0)}
- Account status: {context.get('account_status', 'unknown')}
- Lifetime returns: ${context.get('lifetime_returns', 0)}

CUSTOMER MESSAGE: "{message}"

Analyze this return request carefully. Consider:
1. Does it meet all time and condition requirements?
2. Are there any fraud indicators?
3. Are there any edge cases or exceptions?
4. What is your confidence level?
5. What additional information would help?

Respond ONLY with valid JSON (no markdown):
{{
  "eligible": true|false,
  "confidence": 0.0-1.0,
  "reason": "brief explanation",
  "policy_sections": ["section1", "section2"],
  "edge_cases": ["case1", "case2"],
  "requires_manual_review": true|false,
  "refund_amount": "$X.XX",
  "fraud_risk": "low|medium|high",
  "recommendation": "approve|deny|review"
}}"""
```

---

## Multi-Turn Conversation Management

### Conversation State Manager
```python
# File: src/orchestration/claude_conversation.py

import asyncio
from typing import List, Dict, Optional
import json

class ClaudeConversationManager:
    """Manages multi-turn conversations with Claude agents"""
    
    def __init__(self, claude_client):
        self.client = claude_client
        self.sessions = {}
    
    async def create_session(self, session_id: str, system_prompt: str = None) -> dict:
        """Create conversation session"""
        
        session = {
            "id": session_id,
            "messages": [],
            "system_prompt": system_prompt or self._get_default_system_prompt(),
            "context": {},
            "decisions": []
        }
        
        self.sessions[session_id] = session
        return session
    
    async def send_message(self, session_id: str, user_message: str) -> dict:
        """Send message in conversation session"""
        
        session = self.sessions.get(session_id)
        if not session:
            raise ValueError(f"Session {session_id} not found")
        
        # Add user message
        session["messages"].append({
            "role": "user",
            "content": user_message
        })
        
        # Get Claude response
        response = await self.client.create_message(
            messages=session["messages"],
            model="claude-3-5-sonnet",
            max_tokens=4096,
            system=session["system_prompt"],
            temperature=0.5
        )
        
        # Extract response
        assistant_message = response.content[0].text
        
        # Add to session
        session["messages"].append({
            "role": "assistant",
            "content": assistant_message
        })
        
        return {
            "message": assistant_message,
            "token_usage": {
                "input": response.usage.input_tokens,
                "output": response.usage.output_tokens
            }
        }
    
    async def get_context_summary(self, session_id: str) -> dict:
        """Extract context from conversation"""
        
        session = self.sessions.get(session_id)
        if not session:
            return {}
        
        # Ask Claude to summarize context
        messages = session["messages"] + [
            {
                "role": "user",
                "content": """Summarize this conversation as JSON with:
{
  "customer_issue": "brief description",
  "key_facts": ["fact1", "fact2"],
  "customer_emotion": "emotion_type",
  "required_actions": ["action1", "action2"],
  "unresolved_questions": ["question1"]
}

Return ONLY valid JSON."""
            }
        ]
        
        response = await self.client.create_message(
            messages=messages,
            model="claude-3-5-sonnet",
            max_tokens=2048
        )
        
        import re
        json_match = re.search(r'\{.*\}', response.content[0].text, re.DOTALL)
        if json_match:
            return json.loads(json_match.group())
        return {}
    
    def _get_default_system_prompt(self) -> str:
        """Default system prompt for customer support"""
        return """You are an expert customer support specialist for an e-commerce return system.
        
Your role:
- Listen carefully to customer concerns
- Ask clarifying questions when needed
- Apply return policies fairly and consistently
- Escalate complex cases appropriately
- Always prioritize customer satisfaction within policy bounds

Tone: Professional, empathetic, solution-oriented
Language: Clear and accessible
Approach: First understand, then evaluate, then decide"""
```

---

## Fraud Detection with Reasoning

### Fraud Analysis Agent
```python
# File: src/agents/claude_fraud_detector.py

import json

class ClaudeFraudDetector:
    """Advanced fraud detection using Claude reasoning"""
    
    def __init__(self, claude_client):
        self.client = claude_client
        self.model = "claude-3-5-sonnet"
    
    async def analyze_transaction(self, transaction: dict, customer_history: dict) -> dict:
        """Analyze transaction for fraud indicators"""
        
        prompt = self._build_fraud_analysis_prompt(transaction, customer_history)
        
        response = await self.client.create_message(
            messages=[{"role": "user", "content": prompt}],
            model=self.model,
            max_tokens=4096,
            thinking={
                "type": "enabled",
                "budget_tokens": 2000
            },
            temperature=0.3  # Low temp for consistency
        )
        
        # Extract thinking and response
        thinking = None
        response_text = None
        
        for block in response.content:
            if block.type == "thinking":
                thinking = block.thinking
            elif block.type == "text":
                response_text = block.text
        
        # Parse response
        import re
        json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
        
        if json_match:
            result = json.loads(json_match.group())
        else:
            result = {"response": response_text}
        
        # Add audit trail
        result["analysis_reasoning"] = thinking
        result["analyzed_at"] = datetime.utcnow().isoformat()
        
        return result
    
    def _build_fraud_analysis_prompt(self, transaction: dict, customer_history: dict) -> str:
        """Build fraud analysis prompt"""
        
        return f"""Analyze this transaction for fraud indicators.

TRANSACTION DETAILS:
- Order ID: {transaction.get('order_id')}
- Amount: ${transaction.get('amount')}
- Date: {transaction.get('date')}
- IP Address: {transaction.get('ip_address')}
- Device: {transaction.get('device')}
- Return Reason: {transaction.get('reason')}

CUSTOMER HISTORY:
- Account Age: {customer_history.get('account_age_days')} days
- Total Orders: {customer_history.get('total_orders')}
- Return Rate: {customer_history.get('return_rate')}%
- Chargebacks: {customer_history.get('chargebacks')} (last 90 days)
- Previous Fraud Flags: {customer_history.get('fraud_flags')}
- Average Order Value: ${customer_history.get('avg_order_value')}

FRAUD INDICATORS TO CHECK:
1. Velocity: Multiple high-value returns in short timeframe
2. Pattern: Return rate significantly above average
3. Dispute History: Chargebacks or disputes on account
4. Geographic: IP location inconsistent with billing
5. Device: New device on established account
6. Behavioral: Return request deviates from normal pattern

Provide detailed fraud risk assessment as JSON:
{{
  "fraud_risk_level": "low|medium|high",
  "fraud_score": 0.0-1.0,
  "detected_indicators": ["indicator1", "indicator2"],
  "confidence": 0.0-1.0,
  "recommendation": "approve|deny|review",
  "reasoning_summary": "explanation",
  "requires_verification": true|false,
  "verification_steps": ["step1", "step2"]
}}"""
```

---

## Escalation Decision Engine

### Escalation Agent with Judgment
```python
# File: src/agents/claude_escalation.py

class ClaudeEscalationAgent:
    """Makes nuanced escalation decisions"""
    
    def __init__(self, claude_client):
        self.client = claude_client
    
    async def should_escalate(self, context: dict) -> dict:
        """Determine if case should be escalated to human"""
        
        prompt = f"""Review this case and determine if escalation is needed.

CASE CONTEXT:
- Customer Emotion: {context.get('emotion')}
- Issue Type: {context.get('issue_type')}
- Policy Decision: {context.get('policy_decision')}
- Fraud Risk: {context.get('fraud_risk')}
- Customer Value: ${context.get('customer_lifetime_value')}
- Account Age: {context.get('account_age_days')} days
- Previous Issues: {context.get('previous_escalations')}
- Special Circumstances: {context.get('special_circumstances')}

ESCALATION CRITERIA:
1. Policy Edge Case: Decision is not clear-cut
2. Customer Distress: Emotion score > 0.7
3. High Value: Customer lifetime value > $5000
4. Fraud Concern: Fraud risk > 0.5
5. Repeat Issue: Customer has previous escalations
6. Regulatory: Compliance concerns
7. PR Risk: Potential negative publicity

Make a judgment call. Consider both policy compliance and customer relationship.

Respond as JSON:
{{
  "escalate": true|false,
  "priority": "low|medium|high|urgent",
  "reason": "concise reason",
  "recommended_team": "management|fraud|legal",
  "talking_points": ["point1", "point2"],
  "authority_needed": "supervisor|manager|director"
}}"""
        
        response = await self.client.create_message(
            messages=[{"role": "user", "content": prompt}],
            model="claude-3-5-sonnet",
            max_tokens=2048,
            thinking={"type": "enabled", "budget_tokens": 1500}
        )
        
        # Parse response
        import json, re
        
        response_text = None
        for block in response.content:
            if block.type == "text":
                response_text = block.text
        
        json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
        if json_match:
            return json.loads(json_match.group())
        return {"escalate": True, "reason": "Could not parse decision"}
```

---

## Session and Context Management

### Claude-Aware Session Store
```python
# File: src/storage/claude_session.py

import json
from datetime import datetime, timedelta

class ClaudeSessionStore:
    """Session store optimized for Claude conversations"""
    
    def __init__(self, redis_client):
        self.redis = redis_client
    
    async def create_session(self, session_id: str, initial_context: dict = None) -> dict:
        """Create Claude session with conversation history"""
        
        session = {
            "session_id": session_id,
            "created_at": datetime.utcnow().isoformat(),
            "messages": [],  # Full conversation history
            "context": initial_context or {},
            "decisions": [],
            "escalations": [],
            "summary": None
        }
        
        # Store in Redis with 24h TTL
        await self.redis.setex(
            f"claude_session:{session_id}",
            86400,
            json.dumps(session, default=str)
        )
        
        return session
    
    async def add_message(self, session_id: str, role: str, content: str) -> dict:
        """Add message to conversation history"""
        
        session = await self.get_session(session_id)
        if not session:
            session = await self.create_session(session_id)
        
        # Add message
        session["messages"].append({
            "role": role,
            "content": content,
            "timestamp": datetime.utcnow().isoformat()
        })
        
        # Save
        await self.redis.setex(
            f"claude_session:{session_id}",
            86400,
            json.dumps(session, default=str)
        )
        
        return session
    
    async def add_decision(self, session_id: str, decision: dict) -> dict:
        """Add decision to session"""
        
        session = await self.get_session(session_id)
        if not session:
            return {}
        
        decision["timestamp"] = datetime.utcnow().isoformat()
        session["decisions"].append(decision)
        
        await self.redis.setex(
            f"claude_session:{session_id}",
            86400,
            json.dumps(session, default=str)
        )
        
        return session
    
    async def get_conversation_for_model(self, session_id: str) -> list:
        """Get conversation history in format for Claude API"""
        
        session = await self.get_session(session_id)
        if not session:
            return []
        
        # Filter to just role/content for API
        return [
            {"role": msg["role"], "content": msg["content"]}
            for msg in session["messages"]
        ]
    
    async def get_session(self, session_id: str) -> dict:
        """Retrieve session"""
        data = await self.redis.get(f"claude_session:{session_id}")
        return json.loads(data) if data else None
```

---

## Integration with Orchestration

### Claude-First Workflow
```python
# File: src/orchestration/claude_orchestrator.py

class ClaudeOrchestrator:
    """Orchestration optimized for Claude's strengths"""
    
    def __init__(self, claude_client, session_store):
        self.client = claude_client
        self.session_store = session_store
    
    async def orchestrate_return(self, message: str, session_id: str) -> dict:
        """Orchestrate return workflow with Claude"""
        
        # Load or create session
        session = await self.session_store.get_session(session_id)
        if not session:
            session = await self.session_store.create_session(session_id)
        
        # Add customer message
        await self.session_store.add_message(session_id, "user", message)
        
        # Get conversation history
        messages = await self.session_store.get_conversation_for_model(session_id)
        
        # Execute orchestration
        response = await self.client.create_message(
            messages=messages,
            model="claude-3-5-sonnet",
            max_tokens=4096,
            system=self._get_orchestration_prompt(),
            thinking={"type": "enabled", "budget_tokens": 2000}
        )
        
        # Extract response
        response_text = response.content[0].text
        
        # Add to session
        await self.session_store.add_message(session_id, "assistant", response_text)
        
        # Parse decision
        import json, re
        json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
        result = json.loads(json_match.group()) if json_match else {"response": response_text}
        
        # Record decision
        await self.session_store.add_decision(session_id, {
            "agent": "ClaudeOrchestrator",
            "decision": result,
            "confidence": result.get("confidence", 0)
        })
        
        return result
    
    def _get_orchestration_prompt(self) -> str:
        """System prompt for orchestration"""
        return """You are the main orchestration agent for a customer return system.

Your responsibilities:
1. Understand customer intent and emotion
2. Apply return policies fairly
3. Detect fraud indicators
4. Make escalation decisions
5. Provide clear explanations

For each message, analyze and respond with a JSON decision:
{
  "understanding": "your understanding of the issue",
  "eligible": true|false,
  "confidence": 0.0-1.0,
  "fraud_risk": "low|medium|high",
  "escalate": true|false,
  "next_steps": ["step1", "step2"],
  "message": "response to customer"
}"""
```

---

## Comparison: Claude vs Other Backends

| Capability | Claude | Gemini | GPT-4o |
|---|---|---|---|
| Extended thinking | Excellent | Good | Good |
| Reasoning quality | Best-in-class | Good | Good |
| Context window | 200K | 2M | 128K |
| Multi-turn | Excellent | Good | Good |
| Edge case handling | Best | Good | Good |
| Fraud detection | Excellent | Good | Good |
| Cost | $3/M tokens | $2.50/M | $5/M |

---

## Best Practices with Claude

1. **Use thinking blocks** for complex decisions
2. **Maintain conversation history** for context
3. **Ask for reasoning** in responses
4. **Leverage the 200K context** for full histories
5. **Set lower temperatures** (0.3) for consistency
6. **Test edge cases** thoroughly
7. **Monitor token usage** to optimize costs

---

## Version & Status

- **Version**: 1.0.0
- **Last Updated**: May 21, 2026
- **Status**: Production Ready
- **Custom Endpoint**: https://sodeom.com/apis/ai
