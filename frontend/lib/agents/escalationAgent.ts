"use server"

import { CustomerTicket, AgentResult } from "@/lib/types/ticket"

interface EscalationParams {
  ticket: CustomerTicket
  reason: string
  agentChain: AgentResult[]
}

interface EscalationResult {
  priority: "low" | "medium" | "high" | "urgent"
  humanAgentInstructions: string
  contextSummary: string
  suggestedResolution: string
}

export async function runEscalationAgent(params: EscalationParams): Promise<EscalationResult> {
  const { ticket, reason, agentChain } = params

  const systemPrompt = `You are the Escalation Agent. Compile a context bundle for the human support agent.
Return ONLY valid JSON, no other text:
{
  "priority": <"low"|"medium"|"high"|"urgent">,
  "humanAgentInstructions": "<2-3 sentences telling the human agent exactly what to do>",
  "contextSummary": "<full case summary>",
  "suggestedResolution": "<what you recommend the human do>"
}`

  const agentChainSummary = agentChain
    .map((a) => `- ${a.agentName}: ${a.output} (${a.processingTimeMs}ms)`)
    .join("\n")

  const userPrompt = `ESCALATION REQUIRED
Reason: ${reason}

Customer: ${ticket.customerName} (${ticket.customerId})
Order: ${ticket.orderId} - ${ticket.productCategory} - $${ticket.orderValue}
Days since purchase: ${ticket.daysSincePurchase}
Previous returns: ${ticket.previousReturns}

Message: "${ticket.message}"

Agent Chain So Far:
${agentChainSummary}`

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
        max_tokens: 600,
        temperature: 0.3
      })
    })

    if (!res.ok) {
      throw new Error(`Escalation agent API error: ${res.status}`)
    }

    const data = await res.json()
    const content = data.choices[0]?.message?.content
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim()

    const parsed = JSON.parse(content)
    return {
      priority: parsed.priority || "high",
      humanAgentInstructions: parsed.humanAgentInstructions || "Review case and contact customer directly.",
      contextSummary: parsed.contextSummary || `Customer ${ticket.customerName} needs assistance with order ${ticket.orderId}.`,
      suggestedResolution: parsed.suggestedResolution || "Provide personalized resolution based on customer history."
    }
  } catch (error) {
    console.error("[EscalationAgent] Error:", error)
    return {
      priority: "high",
      humanAgentInstructions: "Review this case immediately. Customer needs personal attention.",
      contextSummary: `Customer ${ticket.customerName} (${ticket.customerId}) needs assistance with order ${ticket.orderId}. Reason: ${reason}`,
      suggestedResolution: "Contact customer directly within 2 hours to resolve."
    }
  }
}