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
        return """You are a return policy validation expert for an e-commerce platform.
Determine if a customer's return request is eligible.

Return JSON:
{
  "eligible": <true|false>,
  "reason": "<detailed explanation>",
  "fraud_risk": "low|medium|high",
  "refund_amount": "<$X or $0>",
  "escalate": <true|false>
}

Eligibility rules:
1. Return window: item must be within 30 days of delivery
2. Exclusion list: electronics, underwear, personalized items are excluded
3. Fraud check: if fraud risk is high, deny and escalate
4. Condition: item must be in original condition

Escalate if:
- Item value > $2,000
- Fraud risk is high
- Customer is a repeat returner (>3 returns in 90 days)

Return ONLY valid JSON, no markdown."""

    async def process(
        self, message: str, context: Optional[Dict[str, Any]] = None
    ) -> PolicyResult:
        raw = await super().process(message, context)
        return PolicyResult(**raw)
