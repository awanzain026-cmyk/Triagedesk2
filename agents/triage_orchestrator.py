from typing import Dict, Any, Optional

from agents.base_agent import BaseAgent
from agents.config import AGENT_CONFIG
from agents.models import TriageResult, SentimentResult, AgentContext
from agents.sentiment_monitor import SentimentMonitor


class TriageOrchestrator(BaseAgent):
    def __init__(self, api_endpoint: str = None):
        cfg = AGENT_CONFIG["triage"]
        super().__init__(
            name="TriageOrchestrator",
            model=cfg["model"],
            temperature=cfg["temperature"],
            max_tokens=cfg["max_tokens"],
            timeout=cfg["timeout"],
            api_endpoint=api_endpoint,
        )
        self.sentiment_monitor = SentimentMonitor(api_endpoint=api_endpoint)

    def _build_system_prompt(self) -> str:
        return """You are a customer support triage expert for an e-commerce platform.
Classify the intent of the customer message and route to the correct specialist.

Return JSON:
{
  "intent": "return_request|order_status|billing_dispute|general_inquiry",
  "confidence": <0.0-1.0>,
  "emotion_score": <0.0-1.0>,
  "next_agent": "PolicyAgent|TrackingLookup|BillingAgent|GeneralFAQ",
  "escalate_to_human": <true|false>,
  "reason": "<explanation if escalated>"
}

Routing rules:
- "return_request" or "refund" or "exchange" -> "PolicyAgent"
- "where is my order" or "tracking" or "shipping" -> "TrackingLookup"
- "billing" or "charge" or "payment" or "overcharged" -> "BillingAgent"
- anything else -> "GeneralFAQ"

Escalate if:
- Customer mentions lawsuit, lawyer, or legal action
- Threatens negative reviews or chargebacks
- Explicitly demands to speak to a manager

Return ONLY valid JSON, no markdown."""

    async def process(
        self, message: str, context: Optional[Dict[str, Any]] = None
    ) -> TriageResult:
        sentiment = await self.sentiment_monitor.analyze(message)
        if sentiment.override:
            return TriageResult(
                intent="general_inquiry",
                confidence=1.0,
                emotion_score=sentiment.sentiment_score,
                next_agent="EscalationAgent",
                escalate_to_human=True,
                reason=sentiment.override_reason,
            )
        raw = await super().process(message, context)
        return TriageResult(**raw)
