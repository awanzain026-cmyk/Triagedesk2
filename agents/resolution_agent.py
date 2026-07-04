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
        return "Execute return/refund action based on policy approval. " \
               "Full refund if within 30d and original condition; partial if used; generate label if eligible. " \
               "Refunds>$500 require escalation. " \
               'Return JSON: {"success","action_taken":"refund_issued|label_generated|replacement_ordered|none","details":{}}'

    async def process(
        self, message: str, context: Optional[Dict[str, Any]] = None
    ) -> ResolutionResult:
        raw = await super().process(message, context)
        if raw.get("error"):
            return ResolutionResult(
                success=False,
                action_taken="none",
                details={"error": raw.get("error", "Resolution agent error")},
            )
        allowed = {"success", "action_taken", "details"}
        filtered = {k: v for k, v in raw.items() if k in allowed}
        return ResolutionResult(**filtered)
