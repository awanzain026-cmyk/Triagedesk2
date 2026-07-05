import { NextRequest, NextResponse } from "next/server"
import { runTriageAgent } from "@/lib/agents/triageAgent"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    if (!body.message) {
      return NextResponse.json({ error: "message required" }, { status: 400 })
    }
    const result = await runTriageAgent(body.message)
    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}