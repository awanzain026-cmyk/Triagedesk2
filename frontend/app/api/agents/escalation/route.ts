import { NextRequest, NextResponse } from "next/server"
import { runEscalationAgent } from "@/lib/agents/escalationAgent"
import { CustomerTicket, AgentResult } from "@/lib/types/ticket"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { ticket, reason, agentChain } = body as {
      ticket: CustomerTicket
      reason: string
      agentChain: AgentResult[]
    }
    if (!ticket || !reason || !agentChain) {
      return NextResponse.json({ error: "ticket, reason, agentChain required" }, { status: 400 })
    }
    const result = await runEscalationAgent({ ticket, reason, agentChain })
    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}