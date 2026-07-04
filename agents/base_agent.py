import asyncio
import json
import logging
import re
from typing import Dict, Any, Optional

from openai import AsyncOpenAI, APIError, APITimeoutError, RateLimitError
from tenacity import (
    retry,
    stop_after_attempt,
    wait_exponential,
    retry_if_exception_type,
    before_sleep_log,
)

from agents.config import AI_ENDPOINT, AI_API_KEY, AGENT_RETRIES, AGENT_RETRY_DELAY


def _extract_json(raw: str) -> Optional[Dict[str, Any]]:
    cleaned = raw.strip()
    if cleaned.startswith("```"):
        lines = cleaned.split("\n", 1)
        if len(lines) > 1:
            cleaned = lines[1]
            idx = cleaned.rfind("```")
            if idx != -1:
                cleaned = cleaned[:idx]
    cleaned = cleaned.strip()
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        pass
    brace_match = re.search(r"\{.*\}", cleaned, re.DOTALL)
    if brace_match:
        try:
            return json.loads(brace_match.group())
        except json.JSONDecodeError:
            pass
    return None


def _coerce_bool(val: Any) -> bool:
    if isinstance(val, bool):
        return val
    if isinstance(val, str):
        return val.strip().lower() in ("true", "yes", "1", "y")
    if isinstance(val, (int, float)):
        return val != 0
    return False


def _coerce_str(val: Any) -> str:
    if isinstance(val, str):
        return val
    if isinstance(val, (int, float)):
        return f"${val}"
    return str(val) if val is not None else ""


def normalize_result(raw: Dict[str, Any]) -> Dict[str, Any]:
    result = {}
    for key, value in raw.items():
        if key in ("eligible", "escalate", "override", "escalate_to_human", "success", "sent"):
            result[key] = _coerce_bool(value)
        elif key in ("refund_amount",):
            result[key] = _coerce_str(value)
        else:
            result[key] = value
    return result


class BaseAgent:
    def __init__(
        self,
        name: str,
        model: str,
        temperature: float = 0.3,
        max_tokens: int = 256,
        timeout: int = 15,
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
            max_retries=1,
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
        content = message
        if context:
            parts = [message]
            for k, v in context.items():
                if v and k not in ("session_id", "customer_id"):
                    if isinstance(v, str):
                        parts.append(f"\n\n[{k}]: {v}")
                    else:
                        parts.append(f"\n\n[{k}]: {json.dumps(v)}")
            content = "\n".join(parts)
        messages.append({"role": "user", "content": content})
        return messages

    async def _llm_call(self, messages: list) -> str:
        response = await self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            temperature=self.temperature,
            max_tokens=self.max_tokens,
            timeout=self.timeout,
        )
        return response.choices[0].message.content or ""

    @retry(
        stop=stop_after_attempt(AGENT_RETRIES + 1),
        wait=wait_exponential(multiplier=AGENT_RETRY_DELAY, min=0.5, max=5),
        retry=retry_if_exception_type((APIError, APITimeoutError, RateLimitError)),
        before_sleep=before_sleep_log(logging.getLogger("retry"), logging.WARNING),
    )
    async def process(
        self, message: str, context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        self.logger.info(f"Processing: {message[:80]}...")
        messages = self._build_messages(message, context)
        try:
            raw = await self._llm_call(messages)
            parsed = _extract_json(raw)
            if parsed is None:
                self.logger.error(f"JSON parse error: {raw[:200]}")
                return {"error": "Failed to parse LLM response", "success": False}
            normalized = normalize_result(parsed)
            self.logger.info(f"Result: {normalized}")
            return normalized
        except (APIError, APITimeoutError, RateLimitError) as e:
            self.logger.error(f"LLM error (will retry): {e}")
            raise
        except Exception as e:
            self.logger.error(f"Error: {e}")
            return {"error": str(e), "success": False}
