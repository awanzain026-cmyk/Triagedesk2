from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from enum import Enum


class Intent(str, Enum):
    return_request = "return_request"
    order_status = "order_status"
    billing_dispute = "billing_dispute"
    general_inquiry = "general_inquiry"


class SentimentResult(BaseModel):
    sentiment_score: float = Field(ge=0.0, le=1.0)
    override: bool = False
    override_reason: str = ""


class TriageResult(BaseModel):
    intent: Intent
    confidence: float = Field(ge=0.0, le=1.0)
    emotion_score: float = Field(ge=0.0, le=1.0)
    next_agent: str
    escalate_to_human: bool = False
    reason: str = ""


class PolicyResult(BaseModel):
    eligible: bool
    reason: str
    fraud_risk: str = "low"
    refund_amount: str = "$0"
    escalate: bool = False


class ResolutionResult(BaseModel):
    success: bool
    action_taken: str = ""
    details: Dict[str, str] = {}


class CommunicationResult(BaseModel):
    channel: str = ""
    body: str = ""
    attachments: List[str] = []
    sent: bool = False


class EscalationResult(BaseModel):
    escalate: bool
    priority: str = "normal"
    reason: str = ""
    ticket_id: str = ""


class AgentContext(BaseModel):
    customer_id: str = ""
    order_id: str = ""
    session_id: str = ""
    metadata: Dict[str, Any] = {}
