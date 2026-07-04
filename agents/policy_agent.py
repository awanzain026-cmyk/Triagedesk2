from typing import Dict, Any, Optional

from agents.base_agent import BaseAgent
from agents.config import AGENT_CONFIG
from agents.models import PolicyResult


class PolicyAgent(BaseAgent):
    def __init__(self, api_endpoint: str = None):
        cfg = AGENT_CONFIG["policy"]
        super().__init__(
            name="PolicyAgent",
            model=cfg["model"],
            temperature=cfg["temperature"],
            max_tokens=cfg["max_tokens"],
            timeout=cfg["timeout"],
            api_endpoint=api_endpoint,
        )

    def _build_system_prompt(self) -> str:
        return "Validate return eligibility. Rules: 30-day window, no electronics/underwear/personalized. " \
               "Escalate if value>$2k or fraud=high or >3 returns/90d. " \
               'Return JSON: {"eligible","reason","fraud_risk":"low|medium|high","refund_amount","escalate"}'

    async def process(
        self, message: str, context: Optional[Dict[str, Any]] = None
    ) -> PolicyResult:
        raw = await super().process(message, context)
        if raw.get("error"):
            return PolicyResult(
                eligible=False,
                reason=raw.get("error", "Policy agent error"),
                fraud_risk="unknown",
                escalate=True,
            )
        allowed = {"eligible", "reason", "fraud_risk", "refund_amount", "escalate"}
        filtered = {k: v for k, v in raw.items() if k in allowed}
        return PolicyResult(**filtered)
