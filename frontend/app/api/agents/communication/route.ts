import { NextRequest, NextResponse } from "next/server"
import { runCommunicationAgent } from "@/lib/agents/communicationAgent"
import { CustomerTicket } from "@/lib/types/ticket"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { ticket, resolution, intent } = body as {
      ticket: CustomerTicket
      resolution: any
      intent: string
    }
    if (!ticket || !resolution || !intent) {
      return NextResponse.json({ error: "ticket, resolution, intent required" }, { status: 400 })
    }
    const result = await runCommunicationAgent({ ticket, resolution, intent })
    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}