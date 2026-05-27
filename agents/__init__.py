from agents.triage_orchestrator import TriageOrchestrator
from agents.policy_agent import PolicyAgent
from agents.resolution_agent import ResolutionAgent
from agents.communication_agent import CommunicationAgent
from agents.escalation_agent import EscalationAgent
from agents.sentiment_monitor import SentimentMonitor

AGENTS = {
    "triage": TriageOrchestrator(),
    "policy": PolicyAgent(),
    "resolution": ResolutionAgent(),
    "communication": CommunicationAgent(),
    "escalation": EscalationAgent(),
    "sentiment": SentimentMonitor(),
}


def get_agent(name: str):
    return AGENTS.get(name)


def list_agents():
    return list(AGENTS.keys())
