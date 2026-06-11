from typing import Dict, Any, Optional

from agents.base_agent import BaseAgent
from agents.config import AGENT_CONFIG
from agents.models import CommunicationResult


class CommunicationAgent(BaseAgent):
    def __init__(self, api_endpoint: str = None):
        cfg = AGENT_CONFIG["communication"]
        super().__init__(
            name="CommunicationAgent",
            model=cfg["model"],
            temperature=cfg["temperature"],
            max_tokens=cfg["max_tokens"],
            timeout=cfg["timeout"],
            api_endpoint=api_endpoint,
        )

    def _build_system_prompt(self) -> str:
        return "Draft empathetic customer message based on resolution. Warm, professional, concise. " \
               "Include specific details (refund amounts, tracking). " \
               'Return JSON: {"channel":"email|sms|chat","body":"<message>","attachments":[],"sent":true}'

    async def process(
        self, message: str, context: Optional[Dict[str, Any]] = None
    ) -> CommunicationResult:
        raw = await super().process(message, context)
        return CommunicationResult(**raw)
