from agents.base_agent import BaseAgent
from agents.config import AGENT_CONFIG
from agents.models import SentimentResult


class SentimentMonitor(BaseAgent):
    def __init__(self, api_endpoint: str = None):
        cfg = AGENT_CONFIG["sentiment"]
        super().__init__(
            name="SentimentMonitor",
            model=cfg["model"],
            temperature=cfg["temperature"],
            max_tokens=cfg["max_tokens"],
            timeout=cfg["timeout"],
            api_endpoint=api_endpoint,
        )

    def _build_system_prompt(self) -> str:
        return """You are a sentiment analysis guardrail for an e-commerce support system.
Analyze the customer message and return a JSON object:
{
  "sentiment_score": <0.0-1.0 where 1.0 is extremely distressed>,
  "override": <true if score > 0.7>,
  "override_reason": "<reason for override or empty string>"
}

Conditions for override (score > 0.7):
- Angry or aggressive language
- Threats, legal mentions
- Extreme frustration
- Multiple exclamation marks with anger
- Mention of harm or damage

Return ONLY valid JSON, no markdown formatting."""

    async def analyze(self, message: str) -> SentimentResult:
        result = await self.process(message)
        return SentimentResult(**result)
