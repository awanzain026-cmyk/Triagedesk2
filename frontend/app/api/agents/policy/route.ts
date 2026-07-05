import { NextRequest, NextResponse } from "next/server"
import { runPolicyAgent } from "@/lib/agents/policyAgent"
import { CustomerTicket, TicketIntent } from "@/lib/types/ticket"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { ticket, intent } = body as { ticket: CustomerTicket; intent: TicketIntent }
    if (!ticket || !intent) {
      return NextResponse.json({ error: "ticket and intent required" }, { status: 400 })
    }
    const result = await runPolicyAgent({ ticket, intent })
    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}