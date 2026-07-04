from typing import Dict, Any, Optional

from agents.base_agent import BaseAgent
from agents.config import AGENT_CONFIG
from agents.models import EscalationResult


class EscalationAgent(BaseAgent):
    def __init__(self, api_endpoint: str = None):
        cfg = AGENT_CONFIG["escalation"]
        super().__init__(
            name="EscalationAgent",
            model=cfg["model"],
            temperature=cfg["temperature"],
            max_tokens=cfg["max_tokens"],
            timeout=cfg["timeout"],
            api_endpoint=api_endpoint,
        )

    def _build_system_prompt(self) -> str:
        return "Classify escalation priority. URGENT: legal/chargeback/security. HIGH: >$2k/distress/fraud. NORMAL: policy override/edge cases. " \
               'Return JSON: {"escalate":true,"priority":"urgent|high|normal","reason":"<classification>","ticket_id":"TICKET-<6 digits>"}'

    async def process(
        self, message: str, context: Optional[Dict[str, Any]] = None
    ) -> EscalationResult:
        raw = await super().process(message, context)
        if raw.get("error"):
            return EscalationResult(
                escalate=True,
                priority="normal",
                reason=raw.get("error", "Escalation agent error"),
            )
        allowed = {"escalate", "priority", "reason", "ticket_id"}
        filtered = {k: v for k, v in raw.items() if k in allowed}
        return EscalationResult(**filtered)
