import { NextRequest, NextResponse } from "next/server"
import { runResolutionAgent } from "@/lib/agents/resolutionAgent"
import { CustomerTicket, TicketIntent, PolicyResult } from "@/lib/types/ticket"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { ticket, policyDecision, intent } = body as {
      ticket: CustomerTicket
      policyDecision: PolicyResult
      intent: TicketIntent
    }
    if (!ticket || !policyDecision || !intent) {
      return NextResponse.json({ error: "ticket, policyDecision, intent required" }, { status: 400 })
    }
    const result = await runResolutionAgent({ ticket, policyDecision, intent })
    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}