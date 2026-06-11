from pydantic import BaseModel, Field, model_validator
from typing import Optional, Dict, Any, List
from enum import Enum


class Intent(str, Enum):
    return_request = "return_request"
    order_status = "order_status"
    billing_dispute = "billing_dispute"
    general_inquiry = "general_inquiry"


class SentimentResult(BaseModel):
    sentiment_score: float = Field(default=0.0, ge=0.0, le=1.0)
    override: bool = False
    override_reason: str = ""


class TriageResult(BaseModel):
    intent: Intent = Intent.general_inquiry
    confidence: float = Field(default=0.0, ge=0.0, le=1.0)
    emotion_score: float = Field(default=0.0, ge=0.0, le=1.0)
    next_agent: str = "GeneralFAQ"
    escalate_to_human: bool = False
    reason: str = ""
    sentiment_skipped: bool = False


def _to_bool(v):
    if isinstance(v, bool):
        return v
    if isinstance(v, str):
        return v.strip().lower() in ("true", "yes", "1", "y")
    if isinstance(v, (int, float)):
        return v != 0
    return False


class PolicyResult(BaseModel):
    eligible: bool = False
    reason: str = ""
    fraud_risk: str = "low"
    refund_amount: str = "$0"
    escalate: bool = False

    @model_validator(mode="before")
    @classmethod
    def coerce_fields(cls, data: Any) -> Any:
        if isinstance(data, dict):
            for field in ("eligible", "escalate"):
                if field in data:
                    data[field] = _to_bool(data[field])
            if "refund_amount" in data and not isinstance(data["refund_amount"], str):
                val = data["refund_amount"]
                data["refund_amount"] = f"${val}" if isinstance(val, (int, float)) and val > 0 else str(val)
        return data


class ResolutionResult(BaseModel):
    success: bool = False
    action_taken: str = ""
    details: Dict[str, str] = {}


class CommunicationResult(BaseModel):
    channel: str = ""
    body: str = ""
    attachments: List[str] = []
    sent: bool = False


class EscalationResult(BaseModel):
    escalate: bool = False
    priority: str = "normal"
    reason: str = ""
    ticket_id: str = ""


class AgentContext(BaseModel):
    customer_id: str = ""
    order_id: str = ""
    session_id: str = ""
    metadata: Dict[str, Any] = {}
