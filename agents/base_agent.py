import json
import logging
import os
from typing import Dict, Any, Optional
from openai import AsyncOpenAI

from agents.config import AI_ENDPOINT, AI_API_KEY, AGENT_CONFIG


class BaseAgent:
    def __init__(
        self,
        name: str,
        model: str,
        temperature: float = 0.7,
        max_tokens: int = 1024,
        timeout: int = 30,
        api_endpoint: str = None,
    ):
        self.name = name
        self.model = model
        self.temperature = temperature
        self.max_tokens = max_tokens
        self.timeout = timeout
        self.api_endpoint = api_endpoint or AI_ENDPOINT

        self.client = AsyncOpenAI(
            api_key=AI_API_KEY,
            base_url=self.api_endpoint,
        )
        self.logger = logging.getLogger(name)

    def _build_system_prompt(self) -> str:
        return ""

    def _build_messages(
        self, message: str, context: Optional[Dict[str, Any]] = None
    ) -> list:
        system = self._build_system_prompt()
        messages = []
        if system:
            messages.append({"role": "system", "content": system})
        messages.append({"role": "user", "content": message})
        return messages

    async def process(
        self, message: str, context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        self.logger.info(f"[{self.name}] Processing: {message[:80]}...")
        messages = self._build_messages(message, context)
        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                temperature=self.temperature,
                max_tokens=self.max_tokens,
                timeout=self.timeout,
            )
            raw = response.choices[0].message.content or ""
            cleaned = raw.strip()
            if cleaned.startswith("```"):
                cleaned = cleaned.split("\n", 1)[-1]
                cleaned = cleaned.rsplit("```", 1)[0]
            parsed = json.loads(cleaned)
            self.logger.info(f"[{self.name}] Result: {parsed}")
            return parsed
        except json.JSONDecodeError:
            self.logger.error(f"[{self.name}] JSON parse error: {raw}")
            return {"error": "Failed to parse LLM response", "success": False}
        except Exception as e:
            self.logger.error(f"[{self.name}] Error: {e}")
            return {"error": str(e), "success": False}
