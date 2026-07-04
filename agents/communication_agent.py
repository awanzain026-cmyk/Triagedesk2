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
        return (
            "You are a professional customer support agent. Draft a response to the customer.\n"
            "Rules:\n"
            "- Be warm, empathetic, and professional\n"
            "- Be concise — no filler\n"
            "- Only include details that are actually provided in the context\n"
            "- If no refund amount is given, say 'we are processing your refund' — never invent dollar amounts\n"
            "- If no tracking number is given, omit it entirely\n"
            "- Never use placeholder text like [Your Name], [Company Name], or [Contact Information]\n"
            "- Never mention fraud, fraud risk, risk assessment, or any internal evaluation to the customer\n"
            "- Sign off with just the company name 'TriageDesk Support'\n"
            "- Return JSON: {\"channel\":\"email|sms|chat\",\"body\":\"<message>\",\"attachments\":[],\"sent\":true}"
        )

    async def process(
        self, message: str, context: Optional[Dict[str, Any]] = None
    ) -> CommunicationResult:
        raw = await super().process(message, context)
        if raw.get("error"):
            return CommunicationResult(
                channel="",
                body="",
                attachments=[],
                sent=False,
            )
        allowed = {"channel", "body", "attachments", "sent"}
        filtered = {k: v for k, v in raw.items() if k in allowed}
        return CommunicationResult(**filtered)
