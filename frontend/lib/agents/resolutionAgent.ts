import { ResolutionResult, CustomerTicket, TicketIntent, PolicyResult } from "@/lib/types/ticket"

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

export async function runResolutionAgent(params: { ticket: CustomerTicket; policyDecision: PolicyResult; intent: TicketIntent }): Promise<ResolutionResult> {
  const { ticket, policyDecision, intent } = params
  
  const systemPrompt = `You are the Resolution Agent. Based on the policy decision, determine and simulate the resolution action.
Return ONLY valid JSON:
{
  "action": <"refund_issued" | "return_label_created" | "replacement_ordered" | "escalated_to_human" | "info_provided">,
  "details": <description of what was done>,
  "refundAmount": <number or null>,
  "estimatedDays": <number or null>,
  "trackingNumber": <mock tracking number string or null>
}`

  const userPrompt = `Policy Decision:
- Eligible: ${policyDecision.eligible}
- Reason: ${policyDecision.reason}
- Recommended Action: ${policyDecision.recommended_action}
- Fraud Risk: ${policyDecision.fraud_risk}

Ticket Details:
- Intent: ${intent}
- Order Value: $${ticket.orderValue}
- Product Category: ${ticket.productCategory}
- Days Since Purchase: ${ticket.daysSincePurchase}`

  try {
    const response = await callLLM([
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ])

    const parsed = JSON.parse(response.trim())
    return {
      action: parsed.action || "info_provided",
      details: parsed.details || "Resolution processed",
      refundAmount: parsed.refundAmount ?? null,
      estimatedDays: parsed.estimatedDays ?? null,
      trackingNumber: parsed.trackingNumber ?? null
    }
  } catch (error) {
    console.error("ResolutionAgent error:", error)
    return { action: "info_provided", details: "Fallback: provided information", refundAmount: null, estimatedDays: null, trackingNumber: null }
  }
}