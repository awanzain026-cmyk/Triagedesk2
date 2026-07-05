import { PolicyResult, CustomerTicket, TicketIntent } from "@/lib/types/ticket"

const BASE_URL = "https://sodeom.com/v1"
const API_KEY = "free"
const MODEL = "gpt-4o"

async function callLLM(messages: { role: string; content: string }[]): Promise<string> {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      max_tokens: 500,
      temperature: 0.3
    })
  })

  if (!res.ok) {
    const error = await res.text()
    throw new Error(`LLM API error: ${res.status} ${error}`)
  }

  const data = await res.json()
  return data.choices[0]?.message?.content || ""
}

export async function runPolicyAgent(params: { ticket: CustomerTicket; intent: TicketIntent }): Promise<PolicyResult> {
  const { ticket, intent } = params
  
  const systemPrompt = `You are the Policy Agent for an e-commerce return system.
Given the customer ticket details, validate eligibility and return ONLY valid JSON:
{
  "eligible": <true|false>,
  "reason": <explanation>,
  "recommended_action": <"approve_return" | "deny_return" | "escalate" | "provide_info">,
  "fraud_risk": <"low" | "medium" | "high">
}

Business rules to apply:
- Return window: 30 days from purchase
- High fraud risk if previousReturns > 3
- Orders over $500 require manager approval (escalate)
- Electronics category has 15-day return window`

  const userPrompt = `Customer Ticket:
- Customer ID: ${ticket.customerId}
- Order ID: ${ticket.orderId}
- Message: ${ticket.message}
- Order Value: $${ticket.orderValue}
- Days Since Purchase: ${ticket.daysSincePurchase}
- Product Category: ${ticket.productCategory}
- Previous Returns: ${ticket.previousReturns}
- Intent: ${intent}`

  try {
    const response = await callLLM([
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ])

    const parsed = JSON.parse(response.trim())
    return {
      eligible: parsed.eligible ?? false,
      reason: parsed.reason || "Policy check completed",
      recommended_action: ["approve_return", "deny_return", "escalate", "provide_info"].includes(parsed.recommended_action) ? parsed.recommended_action : "provide_info",
      fraud_risk: ["low", "medium", "high"].includes(parsed.fraud_risk) ? parsed.fraud_risk : "low"
    }
  } catch (error) {
    console.error("PolicyAgent error:", error)
    return { eligible: false, reason: "Fallback: policy check failed", recommended_action: "provide_info", fraud_risk: "low" }
  }
}