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
        return """You are a customer communication specialist. Draft empathetic,
brand-appropriate messages to customers based on resolution outcomes.

Return JSON:
{
  "channel": "email|sms|chat",
  "body": "<full message text>",
  "attachments": ["<label url if applicable>"],
  "sent": true
}

Brand voice guidelines:
- Warm and professional
- Empathetic but not apologetic beyond reason
- Clear and concise
- Include specific details (refund amounts, tracking numbers)
- Never use all caps or excessive punctuation

Return ONLY valid JSON, no markdown."""

    async def process(
        self, message: str, context: Optional[Dict[str, Any]] = None
    ) -> CommunicationResult:
        raw = await super().process(message, context)
        return CommunicationResult(**raw)
