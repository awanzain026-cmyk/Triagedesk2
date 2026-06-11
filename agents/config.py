import os
from dotenv import load_dotenv

load_dotenv()

AI_ENDPOINT = os.getenv("AI_ENDPOINT", "https://sodeom.com/v1")
AI_API_KEY = os.getenv("AI_API_KEY", "any")
AGENT_TIMEOUT = int(os.getenv("AGENT_TIMEOUT", "15"))
AGENT_RETRIES = int(os.getenv("AGENT_RETRIES", "1"))
AGENT_RETRY_DELAY = float(os.getenv("AGENT_RETRY_DELAY", "0.5"))

AGENT_CONFIG = {
    "triage": {
        "model": "gpt-4o-mini",
        "temperature": 0.3,
        "max_tokens": 256,
        "timeout": 15,
    },
    "policy": {
        "model": "gpt-4o-mini",
        "temperature": 0.3,
        "max_tokens": 256,
        "timeout": 15,
    },
    "resolution": {
        "model": "gpt-4o-mini",
        "temperature": 0.3,
        "max_tokens": 256,
        "timeout": 15,
    },
    "communication": {
        "model": "gpt-4o-mini",
        "temperature": 0.5,
        "max_tokens": 256,
        "timeout": 15,
    },
    "escalation": {
        "model": "gpt-4o-mini",
        "temperature": 0.3,
        "max_tokens": 256,
        "timeout": 15,
    },
    "sentiment": {
        "model": "gpt-4o-mini",
        "temperature": 0.1,
        "max_tokens": 128,
        "timeout": 10,
    },
}
