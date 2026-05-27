# TriageDesk Agents - Claude Implementation

## Overview

This guide shows how to implement TriageDesk agents using Claude's superior reasoning capabilities for complex business logic and edge cases.

---

## Claude-Specific Optimizations

### Advantages
- Extended context window (200K tokens)
- Superior reasoning for complex logic
- Excellent at edge case handling
- Strong instruction following
- Multimodal input support
- Cost-efficient for complex problems

### When to Use Claude
- Complex business rule validation
- Fraud detection and pattern analysis
- Edge case reasoning
- Policy exception handling
- Sentiment analysis and empathy
- Multi-step decision making

---

## Agent Implementation with Claude

### Base Agent Class
```python
# agents/base_agent.py
from openai import OpenAI
import os
from typing import Dict, Any, Optional
import logging

class BaseAgent:
    def __init__(self, name: str, model: str = "claude-3-5-sonnet", 
                 api_endpoint: str = None):
        self.name = name
        self.model = model
        self.api_endpoint = api_endpoint or "https://sodeom.com/apis/ai"
        self.logger = logging.getLogger(name)
        
        # Initialize OpenAI-compatible client for Claude
        self.client = OpenAI(
            api_key=os.getenv("AI_API_KEY"),
            base_url=self.api_endpoint
        )
    
    async def process(self, message: str, context: Optional[Dict] = None) -> Dict[str, Any]:
        """Process input through agent"""
        self.logger.info(f"[{self.name}] Processing: {message[:50]}...")
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "user", "content": message}
                ],
                max_tokens=2048,
                temperature=0.7
            )
            
            return {"response": response.choices[0].message.content}
        except Exception as e:
            self.logger.error(f"Error: {e}")
            return {"error": str(e), "success": False}
```

### Triage Orchestrator with Reasoning
```python
# agents/triage_orchestrator.py
from .base_agent import BaseAgent
import json

class TriageOrchestrator(BaseAgent):
    def __init__(self, api_endpoint: str = None):
        super().__init__(
            name="TriageOrchestrator",
            model="claude-3-5-sonnet",
            api_endpoint=api_endpoint
        )
    
    async def process(self, message: str, context: Optional[Dict] = None) -> Dict:
        """Classify intent using extended reasoning"""
        
        prompt = f"""You are a customer support triage expert. Analyze this customer message:

"{message}"

Consider:
1. Primary intent (return, tracking, billing, general)
2. Emotional state (tone, frustration level)
3. Urgency signals
4. Risk indicators (legal mentions, threats)
5. Context requirements

Output your decision as JSON:
{{
  "intent": "return_request|order_status|billing_dispute|general",
  "confidence": 0.0-1.0,
  "emotion_score": 0.0-1.0,
  "urgency": "low|medium|high|critical",
  "risk_signals": ["list of any concerning phrases"],
  "next_agent": "PolicyAgent|TrackingLookup|BillingAgent|GeneralFAQ|EscalationAgent",
  "escalate_to_human": bool,
  "reasoning": "brief explanation of decision"
}}"""
        
        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=1024,
            temperature=0.5
        )
        
        return self._parse_response(response)
    
    def _parse_response(self, response) -> Dict:
        """Parse Claude response"""
        content = response.choices[0].message.content
        try:
            return json.loads(content)
        except:
            return {"response": content}
```

### Policy Agent with Complex Logic
```python
# agents/policy_agent.py
from .base_agent import BaseAgent
import json

class PolicyAgent(BaseAgent):
    def __init__(self, api_endpoint: str = None):
        super().__init__(
            name="PolicyAgent",
            model="claude-3-5-sonnet",
            api_endpoint=api_endpoint
        )
    
    async def process(self, message: str, context: Optional[Dict] = None) -> Dict:
        """Validate return eligibility with reasoning"""
        
        order_details = context.get("order_details", {}) if context else {}
        customer_history = context.get("customer_history", {}) if context else {}
        
        prompt = f"""You are a return policy expert. Validate return eligibility based on:

Return Request: {message}

Order Details:
- Order ID: {order_details.get('order_id')}
- Purchase Date: {order_details.get('purchase_date')}
- Item Category: {order_details.get('category')}
- Item Condition: {order_details.get('condition')}
- Order Value: {order_details.get('value')}

Customer History:
- Loyalty Tier: {customer_history.get('tier')}
- Past Returns: {customer_history.get('return_count')}
- Chargebacks: {customer_history.get('chargeback_count')}
- Fraud Flags: {customer_history.get('fraud_flags')}

Business Rules:
1. Return window: ≤ 30 days from purchase
2. Item exclusions: digital products, final-sale, opened software
3. Maximum refund without approval: $500
4. Fraud threshold: > 2 chargebacks in 90 days

Analyze each criteria and provide reasoning. Output JSON:
{{
  "eligible": true|false,
  "criteria": {{
    "within_window": true|false,
    "not_excluded": true|false,
    "no_fraud_signals": true|false,
    "condition_acceptable": true|false
  }},
  "refund_amount": "$X",
  "fraud_risk": "low|medium|high",
  "requires_approval": bool,
  "recommended_action": "approve|deny|escalate",
  "exception_justification": "string if exception recommended",
  "reasoning": "detailed explanation"
}}"""
        
        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=1500,
            temperature=0.3
        )
        
        return self._parse_response(response)
```

### Escalation Agent with Edge Case Detection
```python
# agents/escalation_agent.py
from .base_agent import BaseAgent
import json

class EscalationAgent(BaseAgent):
    def __init__(self, api_endpoint: str = None):
        super().__init__(
            name="EscalationAgent",
            model="claude-3-5-sonnet",
            api_endpoint=api_endpoint
        )
    
    async def process(self, message: str, context: Optional[Dict] = None) -> Dict:
        """Detect edge cases and escalate with reasoning"""
        
        triage_result = context.get("triage_result", {}) if context else {}
        policy_result = context.get("policy_result", {}) if context else {}
        customer_data = context.get("customer_data", {}) if context else {}
        
        prompt = f"""You are an escalation specialist. Analyze this case for human escalation:

Customer Message: {message}

Triage Assessment:
- Emotion Score: {triage_result.get('emotion_score')}
- Risk Signals: {triage_result.get('risk_signals')}
- Urgency: {triage_result.get('urgency')}

Policy Assessment:
- Eligible: {policy_result.get('eligible')}
- Fraud Risk: {policy_result.get('fraud_risk')}
- Amount: {policy_result.get('refund_amount')}
- Requires Approval: {policy_result.get('requires_approval')}

Customer Data:
- Lifetime Value: {customer_data.get('lifetime_value')}
- VIP Status: {customer_data.get('vip_status')}
- Previous Issues: {customer_data.get('issue_count')}

Escalation Triggers:
1. High emotion (score > 0.7)
2. High-value orders (> $2,000)
3. Legal threats or complaints
4. Repeat issues (> 2 in 90 days)
5. Fraud uncertainty
6. Policy exceptions
7. Chargeback risk

Determine if escalation is needed and why. Output JSON:
{{
  "escalate": true|false,
  "priority": "urgent|high|normal",
  "reasons": ["array of escalation triggers"],
  "recommended_action": "full_refund|partial_refund|replacement|investigation|exception",
  "human_guidance": "specific instructions for support agent",
  "suggested_compensation": "goodwill gesture if appropriate",
  "reasoning": "detailed analysis"
}}"""
        
        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=1500,
            temperature=0.5
        )
        
        return self._parse_response(response)
```

### Sentiment Monitor with Empathy
```python
# agents/sentiment_monitor.py
from .base_agent import BaseAgent
import json

class SentimentMonitor(BaseAgent):
    def __init__(self, api_endpoint: str = None):
        super().__init__(
            name="SentimentMonitor",
            model="claude-3-5-sonnet",
            api_endpoint=api_endpoint
        )
    
    async def process(self, message: str, context: Optional[Dict] = None) -> Dict:
        """Analyze sentiment with emotional intelligence"""
        
        prompt = f"""Analyze the emotional state and risk of this customer message:

"{message}"

Consider:
1. Explicit emotion words (furious, devastated, love, grateful)
2. Tone and language intensity
3. Complaint severity
4. Legal/threat language
5. Mental health risk signals (suicidal ideation, crisis)
6. De-escalation opportunity

Scoring Guide:
- 0.0-0.2: Positive, satisfied
- 0.3-0.4: Neutral, matter-of-fact
- 0.5-0.6: Mild frustration, impatience
- 0.7-0.8: Angry, upset, distressed
- 0.9-1.0: Extremely upset, threatening, crisis

Output JSON:
{{
  "sentiment_score": 0.0-1.0,
  "emotion": "positive|neutral|frustrated|angry|distressed|critical",
  "intensity": "low|medium|high|extreme",
  "tone_analysis": "brief description",
  "risk_factors": ["array of concerning elements"],
  "mental_health_risk": bool,
  "override_routing": bool,
  "override_reason": "string if override needed",
  "de_escalation_tips": "suggestions for support agent",
  "requires_immediate_attention": bool
}}"""
        
        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=1024,
            temperature=0.7
        )
        
        return self._parse_response(response)
```

---

## Extended Context Window Usage

### Using Full Conversation History
```python
# agents/context_manager.py
from typing import List, Dict

class ContextManager:
    def __init__(self, max_context_tokens: int = 150000):
        self.max_context_tokens = max_context_tokens
    
    def build_context_prompt(self, conversation_history: List[Dict], 
                            current_message: str) -> str:
        """Build prompt with full conversation history"""
        
        # Claude can handle 200K context, use most of it
        history_text = "\n".join([
            f"{msg['role'].upper()}: {msg['content']}"
            for msg in conversation_history[-50:]  # Last 50 messages
        ])
        
        prompt = f"""You are a customer support agent. Review the conversation history and current message:

CONVERSATION HISTORY:
{history_text}

CURRENT MESSAGE:
{current_message}

Consider the full context of this customer's situation when responding."""
        
        return prompt
```

---

## Complex Multi-Step Reasoning

### Chain-of-Thought Analysis
```python
# agents/reasoning.py
from .base_agent import BaseAgent

class ReasoningAgent(BaseAgent):
    async def analyze_with_reasoning(self, problem: str) -> Dict:
        """Use extended thinking for complex decisions"""
        
        prompt = f"""Analyze this customer support problem step-by-step:

{problem}

Break down your analysis:
1. What information do we have?
2. What are the key decision factors?
3. What are the risks if we approve/deny?
4. What precedents exist?
5. What's the fairest solution?
6. What's the business-optimal solution?
7. Recommendation and justification"""
        
        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=2048,
            temperature=0.5
        )
        
        return {"reasoning": response.choices[0].message.content}
```

---

## Testing with Claude

### Unit Tests
```python
# agents/tests/test_claude_agents.py
import pytest
from agents import TriageOrchestrator, PolicyAgent, EscalationAgent

@pytest.mark.asyncio
async def test_triage_with_claude():
    agent = TriageOrchestrator(
        api_endpoint="https://sodeom.com/apis/ai"
    )
    
    result = await agent.process("I want to return my laptop, very upset")
    
    assert "intent" in result
    assert "emotion_score" in result
    assert result["emotion_score"] > 0.5

@pytest.mark.asyncio
async def test_complex_policy_decision():
    agent = PolicyAgent()
    
    context = {
        "order_details": {
            "order_id": "ORD-123",
            "purchase_date": "2026-05-01",
            "category": "electronics",
            "value": 1500
        },
        "customer_history": {
            "tier": "vip",
            "return_count": 1,
            "chargeback_count": 0
        }
    }
    
    result = await agent.process(
        "Requesting return of laptop",
        context
    )
    
    assert "eligible" in result
    assert "reasoning" in result
```

---

## Prompt Engineering Best Practices

### Structure for Clarity
```python
def build_effective_prompt(task: str, context: str, examples: List[str], 
                          output_format: str) -> str:
    """Build well-structured prompts for Claude"""
    
    return f"""TASK:
{task}

CONTEXT:
{context}

EXAMPLES:
{chr(10).join(examples)}

OUTPUT FORMAT:
{output_format}

Now, analyze the situation and provide your response."""
```

---

## Deployment Configuration

### Environment Variables
```bash
AI_ENDPOINT=https://sodeom.com/apis/ai
AI_API_KEY=your-claude-api-key
AGENT_TIMEOUT=30
AGENT_MAX_TOKENS=2048
AGENT_TEMPERATURE=0.7
```

### Docker Compose
```yaml
version: '3.8'
services:
  agents:
    build: .
    ports:
      - "8080:8080"
    environment:
      - AI_ENDPOINT=https://sodeom.com/apis/ai
      - AI_API_KEY=${AI_API_KEY}
    command: python -m agents.main
```

---

## Performance Considerations

### Rate Limiting
```python
# agents/rate_limiter.py
from datetime import datetime, timedelta
import asyncio

class RateLimiter:
    def __init__(self, max_requests: int = 100, window: int = 60):
        self.max_requests = max_requests
        self.window = window
        self.requests = []
    
    async def wait_if_needed(self):
        """Implement token bucket algorithm"""
        now = datetime.now()
        # Remove old requests outside window
        self.requests = [
            t for t in self.requests 
            if now - t < timedelta(seconds=self.window)
        ]
        
        if len(self.requests) >= self.max_requests:
            sleep_time = (self.requests[0] - now).total_seconds() + self.window
            await asyncio.sleep(sleep_time)
        
        self.requests.append(now)
```

---

## Best Practices

1. **Use Extended Context**: Full conversation history in Claude's 200K window
2. **Leverage Reasoning**: Complex logic benefits from step-by-step analysis
3. **Structured Outputs**: Consistent JSON responses
4. **Temperature Control**: Lower (0.3) for accuracy, higher (0.7) for creativity
5. **Error Handling**: Graceful degradation on API failures
6. **Cost Monitoring**: Track token usage across agents

---

## Quick Reference

| Feature | Implementation |
|---------|---|
| Basic Agent | `BaseAgent` class |
| Complex Logic | `PolicyAgent` with multi-step reasoning |
| Sentiment | `SentimentMonitor` with empathy |
| Escalation | `EscalationAgent` with edge case detection |
| Context | Full conversation history support |
| Cost | Reasonable for complex problems |

---

**Version**: 1.0.0  
**Last Updated**: May 21, 2026  
**Status**: Production Ready
