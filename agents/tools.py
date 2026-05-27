import httpx
import os
from typing import Dict, Any, Optional


API_BASE = os.getenv("EXTERNAL_API_BASE", "https://api.example.com")
AUTH_TOKEN = os.getenv("EXTERNAL_AUTH_TOKEN", "")

_headers = {"Authorization": f"Bearer {AUTH_TOKEN}"}


async def get_customer_profile(customer_id: str) -> Dict[str, Any]:
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{API_BASE}/customers/{customer_id}",
            headers=_headers,
            timeout=5,
        )
        resp.raise_for_status()
        return resp.json()


async def check_return_policy(order_id: str) -> Dict[str, Any]:
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{API_BASE}/orders/{order_id}/return-policy",
            headers=_headers,
            timeout=5,
        )
        resp.raise_for_status()
        return resp.json()


async def get_order_details(order_id: str) -> Dict[str, Any]:
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{API_BASE}/orders/{order_id}",
            headers=_headers,
            timeout=5,
        )
        resp.raise_for_status()
        return resp.json()


async def check_exclusion_list(category: str) -> Dict[str, Any]:
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{API_BASE}/exclusions",
            params={"category": category},
            headers=_headers,
            timeout=5,
        )
        resp.raise_for_status()
        return resp.json()


async def check_fraud_history(customer_id: str) -> Dict[str, Any]:
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{API_BASE}/customers/{customer_id}/fraud-flags",
            headers=_headers,
            timeout=5,
        )
        resp.raise_for_status()
        return resp.json()


async def process_refund(
    order_id: str, amount: float, reason: str
) -> Dict[str, Any]:
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{API_BASE}/refunds",
            json={"order_id": order_id, "amount": amount, "reason": reason},
            headers=_headers,
            timeout=10,
        )
        resp.raise_for_status()
        return resp.json()


async def create_return_label(order_id: str) -> Dict[str, Any]:
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{API_BASE}/orders/{order_id}/return-label",
            headers=_headers,
            timeout=15,
        )
        resp.raise_for_status()
        return resp.json()


async def create_replacement_order(order_id: str) -> Dict[str, Any]:
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{API_BASE}/orders/{order_id}/replace",
            headers=_headers,
            timeout=10,
        )
        resp.raise_for_status()
        return resp.json()


async def send_notification(
    channel: str, to: str, subject: str, body: str
) -> Dict[str, Any]:
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{API_BASE}/notifications/send",
            json={
                "channel": channel,
                "to": to,
                "subject": subject,
                "body": body,
            },
            headers=_headers,
            timeout=10,
        )
        resp.raise_for_status()
        return resp.json()


async def create_human_ticket(
    customer_id: str, context: Dict[str, Any], priority: str
) -> Dict[str, Any]:
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{API_BASE}/tickets",
            json={
                "customer_id": customer_id,
                "context": context,
                "priority": priority,
            },
            headers=_headers,
            timeout=10,
        )
        resp.raise_for_status()
        return resp.json()


async def log_resolution(
    session_id: str, action: str, result: Dict[str, Any]
) -> Dict[str, Any]:
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{API_BASE}/analytics/resolutions",
            json={
                "session_id": session_id,
                "action": action,
                "result": result,
            },
            headers=_headers,
            timeout=5,
        )
        resp.raise_for_status()
        return resp.json()


TOOL_REGISTRY = {
    "get_customer_profile": get_customer_profile,
    "check_return_policy": check_return_policy,
    "get_order_details": get_order_details,
    "check_exclusion_list": check_exclusion_list,
    "check_fraud_history": check_fraud_history,
    "process_refund": process_refund,
    "create_return_label": create_return_label,
    "create_replacement_order": create_replacement_order,
    "send_notification": send_notification,
    "create_human_ticket": create_human_ticket,
    "log_resolution": log_resolution,
}
