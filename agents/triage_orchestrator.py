import asyncio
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
        return "Classify intent: return_request|order_status|billing_dispute|general_inquiry. " \
               "Route: return/refund->PolicyAgent, tracking->TrackingLookup, billing->BillingAgent, else->GeneralFAQ. " \
               "Escalate if lawsuit/legal/chargeback/manager demand. " \
               'Return JSON: {"intent","confidence","emotion_score","next_agent","escalate_to_human","reason"}'

    async def process(
        self, message: str, context: Optional[Dict[str, Any]] = None
    ) -> TriageResult:
        sentiment_task = asyncio.create_task(self.sentiment_monitor.analyze(message))
        triage_task = asyncio.create_task(super().process(message, context))
        sentiment, raw = await asyncio.gather(sentiment_task, triage_task)

        if raw.get("error"):
            self.logger.error(f"Triage failed, returning fallback: {raw['error']}")
            return TriageResult(
                intent="general_inquiry",
                confidence=0.0,
                emotion_score=sentiment.sentiment_score if sentiment else 0.5,
                next_agent="EscalationAgent",
                escalate_to_human=True,
                reason=f"Triage failed: {raw.get('error', 'unknown')}",
            )

        if sentiment.override:
            return TriageResult(
                intent="general_inquiry",
                confidence=1.0,
                emotion_score=sentiment.sentiment_score,
                next_agent="EscalationAgent",
                escalate_to_human=True,
                reason=sentiment.override_reason,
            )
        return TriageResult(**raw)
