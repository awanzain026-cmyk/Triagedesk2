"use server"

import { CustomerTicket, ResolutionAction } from "@/lib/types/ticket"

interface ResolutionResult {
  action: ResolutionAction
  details: string
  refundAmount: number | null
  estimatedDays: number | null
  trackingNumber: string | null
}

interface CommunicationResult {
  subject: string
  message: string
  tone: "empathetic" | "informational" | "apologetic" | "positive"
}

export async function runCommunicationAgent(params: {
  ticket: CustomerTicket
  resolution: ResolutionResult
  intent: string
}): Promise<CommunicationResult> {
  const { ticket, resolution, intent } = params

  const systemPrompt = `You are the Communication Agent for TriageDesk customer support.
Draft a professional, empathetic customer-facing response message.
Brand voice: warm, professional, solution-focused. Never robotic.
Return ONLY valid JSON, no other text:
{
  "subject": "<email subject line>",
  "message": "<full customer-facing message, 3-5 sentences>",
  "tone": "<empathetic|informational|apologetic|positive>"
}`

  const userPrompt = `Customer: ${ticket.customerName}
Order: ${ticket.orderId} (${ticket.productCategory}, $${ticket.orderValue})
Issue: ${ticket.message}
Resolution Action: ${resolution.action}
Resolution Details: ${resolution.details}
Intent: ${intent}

Draft the customer response.`

  try {
    const res = await fetch("https://sodeom.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer free"
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        max_tokens: 500,
        temperature: 0.4
      })
    })

    if (!res.ok) {
      throw new Error(`Communication agent API error: ${res.status}`)
    }

    const data = await res.json()
    const content = data.choices[0]?.message?.content
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim()

    const parsed = JSON.parse(content)
    return {
      subject: parsed.subject || "Update on your request",
      message: parsed.message || "We've processed your request. Thank you for your patience.",
      tone: parsed.tone || "empathetic"
    }
  } catch (error) {
    console.error("[CommunicationAgent] Error:", error)
    return {
      subject: "Update on your request",
      message: "We've processed your request and will follow up shortly. Thank you for your patience.",
      tone: "empathetic"
    }
  }
}