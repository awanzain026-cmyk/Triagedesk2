import asyncio
import re
from typing import Dict, Any, Optional

from agents.base_agent import BaseAgent
from agents.config import AGENT_CONFIG
from agents.models import TriageResult, SentimentResult, AgentContext
from agents.sentiment_monitor import SentimentMonitor

EMOTION_WORDS = re.compile(
    r"angry|frustrated|hate|terrible|worst|furious|disgusted|upset|disappointed|"
    r"annoyed|furious|livid|enraged|outraged|devastated|miserable|"
    r"lawsuit|lawyer|legal|sue|chargeback|manager|supervisor|"
    r"!{2,}|damaged|broken|defective|stolen|scam|fraud|"
    r"never again|worst experience|unacceptable", re.I
)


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

    def _needs_sentiment(self, message: str) -> bool:
        if len(message) > 50:
            return True
        if EMOTION_WORDS.search(message):
            return True
        if message.count("!") >= 2:
            return True
        return False

    async def process(
        self, message: str, context: Optional[Dict[str, Any]] = None
    ) -> TriageResult:
        needs_sentiment = self._needs_sentiment(message)

        if needs_sentiment:
            sentiment_task = asyncio.create_task(self.sentiment_monitor.analyze(message))
            triage_task = asyncio.create_task(super().process(message, context))
            sentiment, raw = await asyncio.gather(sentiment_task, triage_task)
        else:
            self.logger.info("Skipping sentiment for short/simple message")
            sentiment = SentimentResult(sentiment_score=0.3, override=False, override_reason="")
            raw = await super().process(message, context)

        skipped = not needs_sentiment

        if raw.get("error"):
            self.logger.error(f"Triage failed, returning fallback: {raw['error']}")
            return TriageResult(
                intent="general_inquiry",
                confidence=0.0,
                emotion_score=sentiment.sentiment_score,
                next_agent="EscalationAgent",
                escalate_to_human=True,
                reason=f"Triage failed: {raw.get('error', 'unknown')}",
                sentiment_skipped=skipped,
            )

        if sentiment.override:
            return TriageResult(
                intent="general_inquiry",
                confidence=1.0,
                emotion_score=sentiment.sentiment_score,
                next_agent="EscalationAgent",
                escalate_to_human=True,
                reason=sentiment.override_reason,
                sentiment_skipped=skipped,
            )
        return TriageResult(**{k: v for k, v in raw.items() if k in TriageResult.model_fields}, sentiment_skipped=skipped)
