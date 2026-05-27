import os

AI_ENDPOINT = os.getenv("AI_ENDPOINT", "https://sodeom.com/apis/ai")
AI_API_KEY = os.getenv("AI_API_KEY", "")
AGENT_TIMEOUT = int(os.getenv("AGENT_TIMEOUT", "30"))
AGENT_RETRIES = int(os.getenv("AGENT_RETRIES", "3"))

AGENT_CONFIG = {
    "triage": {
        "model": "gpt-4o",
        "temperature": 0.7,
        "max_tokens": 1024,
        "timeout": 30,
    },
    "policy": {
        "model": "gpt-4o-mini",
        "temperature": 0.5,
        "max_tokens": 512,
        "timeout": 10,
    },
    "resolution": {
        "model": "gpt-4o-mini",
        "temperature": 0.3,
        "max_tokens": 512,
        "timeout": 15,
    },
    "communication": {
        "model": "gpt-4o-mini",
        "temperature": 0.7,
        "max_tokens": 512,
        "timeout": 10,
    },
    "escalation": {
        "model": "gpt-4o",
        "temperature": 0.7,
        "max_tokens": 1024,
        "timeout": 10,
    },
    "sentiment": {
        "model": "gpt-4o-mini",
        "temperature": 0.3,
        "max_tokens": 256,
        "timeout": 5,
    },
}
