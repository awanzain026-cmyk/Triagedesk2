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
        return "Analyze sentiment. Return JSON: " \
               '{"sentiment_score": 0.0-1.0, "override": true if >0.7, "override_reason": ""}' \
               " Override if angry, threatening, legal, extreme frustration."

    async def analyze(self, message: str) -> SentimentResult:
        result = await self.process(message)
        if result.get("error"):
            return SentimentResult(sentiment_score=0.0, override=False, override_reason="")
        allowed = {"sentiment_score", "override", "override_reason"}
        filtered = {k: v for k, v in result.items() if k in allowed}
        return SentimentResult(**filtered)
