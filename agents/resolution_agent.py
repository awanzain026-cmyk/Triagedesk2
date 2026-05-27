from typing import Dict, Any, Optional

from agents.base_agent import BaseAgent
from agents.config import AGENT_CONFIG
from agents.models import ResolutionResult


class ResolutionAgent(BaseAgent):
    def __init__(self, api_endpoint: str = None):
        cfg = AGENT_CONFIG["resolution"]
        super().__init__(
            name="ResolutionAgent",
            model=cfg["model"],
            temperature=cfg["temperature"],
            max_tokens=cfg["max_tokens"],
            timeout=cfg["timeout"],
            api_endpoint=api_endpoint,
        )

    def _build_system_prompt(self) -> str:
        return """You are a resolution execution agent. Based on an approved policy decision,
execute the appropriate action and record the result.

Return JSON:
{
  "success": <true|false>,
  "action_taken": "refund_issued|label_generated|replacement_ordered|none",
  "details": {
    "refund_id": "<if refund issued>",
    "tracking": "<if label generated>",
    "replacement_order_id": "<if replacement ordered>"
  }
}

Rules:
1. Full refund: if item is within 30 days and in original condition
2. Partial refund: if item is used but still returnable
3. Return label: always generate when eligible
4. Replacement: only for defective items
5. Refunds > $500 require escalation (set success=false)

Return ONLY valid JSON, no markdown."""

    async def process(
        self, message: str, context: Optional[Dict[str, Any]] = None
    ) -> ResolutionResult:
        raw = await super().process(message, context)
        return ResolutionResult(**raw)
