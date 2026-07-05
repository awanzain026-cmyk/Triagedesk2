import { TriageResult } from "@/lib/types/ticket"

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

export async function runTriageAgent(message: string): Promise<TriageResult> {
  const systemPrompt = `You are the Triage Orchestrator for an e-commerce customer support system.
Classify the customer message intent and return ONLY valid JSON:
{
  "intent": <"return_request" | "order_status" | "billing_dispute" | "general_inquiry">,
  "confidence": <number 0.0-1.0>,
  "summary": <one sentence summary of the issue>,
  "urgency": <"low" | "medium" | "high">
}`

  try {
    const response = await callLLM([
      { role: "system", content: systemPrompt },
      { role: "user", content: message }
    ])

    const parsed = JSON.parse(response.trim())
    return {
      intent: parsed.intent || "general_inquiry",
      confidence: Math.max(0, Math.min(1, parsed.confidence || 0.8)),
      summary: parsed.summary || "Customer inquiry received",
      urgency: ["low", "medium", "high"].includes(parsed.urgency) ? parsed.urgency : "medium"
    }
  } catch (error) {
    console.error("TriageAgent error:", error)
    return { intent: "general_inquiry", confidence: 0.5, summary: "Fallback triage", urgency: "medium" }
  }
}