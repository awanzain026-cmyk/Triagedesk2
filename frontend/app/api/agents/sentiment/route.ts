import { NextRequest, NextResponse } from "next/server"
import { runSentimentAgent } from "@/lib/agents/sentimentAgent"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    if (!body.message) {
      return NextResponse.json({ error: "message required" }, { status: 400 })
    }
    const result = await runSentimentAgent(body.message)
    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}