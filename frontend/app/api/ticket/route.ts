import { NextRequest, NextResponse } from "next/server"
import { runAgentPipeline } from "@/lib/agentRunner"
import { CustomerTicket } from "@/lib/types/ticket"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    if (!body.message || !body.customerId) {
      return NextResponse.json(
        { error: "message and customerId are required" },
        { status: 400 }
      )
    }

    const ticket: CustomerTicket = {
      customerId: body.customerId || "CUST-001",
      customerName: body.customerName || "Customer",
      orderId: body.orderId || `ORD-${Date.now()}`,
      message: body.message,
      orderValue: body.orderValue || 99.99,
      daysSincePurchase: body.daysSincePurchase || 5,
      productCategory: body.productCategory || "General",
      previousReturns: body.previousReturns || 0
    }

    const result = await runAgentPipeline(ticket)

    return NextResponse.json(result, { status: 200 })
  } catch (error: any) {
    console.error("Ticket processing error:", error)
    return NextResponse.json(
      { error: "Agent pipeline failed", details: error.message },
      { status: 500 }
    )
  }
}