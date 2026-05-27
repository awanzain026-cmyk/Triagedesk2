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
        return """You are an escalation specialist for customer support.
Analyze the case context and determine the escalation priority.

Return JSON:
{
  "escalate": true,
  "priority": "urgent|high|normal",
  "reason": "<classification: legal_threat|high_value|emotional_distress|fraud_suspicion|policy_override>",
  "ticket_id": "TICKET-<random 6 digits>"
}

Escalation priority rules:
- URGENT: legal threats, active chargeback, security concerns
- HIGH: high-value orders (>$2,000), emotional distress, repeat fraud
- NORMAL: policy overrides, edge cases, manager requests

Return ONLY valid JSON, no markdown."""

    async def process(
        self, message: str, context: Optional[Dict[str, Any]] = None
    ) -> EscalationResult:
        raw = await super().process(message, context)
        return EscalationResult(**raw)
