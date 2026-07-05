import { SentimentResult } from "@/lib/types/ticket"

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

export async function runSentimentAgent(message: string): Promise<SentimentResult> {
  const systemPrompt = `You are the Sentiment Monitor for a customer support system. 
Analyze the customer message and return ONLY valid JSON, no other text:
{
  "score": <number 0.0-1.0 where 1.0 = extremely negative/distressed>,
  "flag": <true if score > 0.7>,
  "reason": <one sentence explanation>
}
Scores above 0.7 indicate the customer needs immediate human attention.`

  try {
    const response = await callLLM([
      { role: "system", content: systemPrompt },
      { role: "user", content: message }
    ])

    const parsed = JSON.parse(response.trim())
    return {
      score: Math.max(0, Math.min(1, parsed.score)),
      flag: parsed.flag === true || parsed.score > 0.7,
      reason: parsed.reason || "Sentiment analysis completed"
    }
  } catch (error) {
    console.error("SentimentAgent error:", error)
    return { score: 0.3, flag: false, reason: "Fallback: unable to analyze sentiment" }
  }
}