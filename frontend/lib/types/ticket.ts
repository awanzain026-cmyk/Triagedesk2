export type TicketIntent = 
  | "return_request" 
  | "order_status" 
  | "billing_dispute" 
  | "general_inquiry"

export type ResolutionAction = 
  | "refund_issued"
  | "return_label_created" 
  | "replacement_ordered"
  | "escalated_to_human"
  | "info_provided"
  | "pending"

export interface CustomerTicket {
  customerId: string
  customerName: string
  orderId: string
  message: string
  orderValue: number
  daysSincePurchase: number
  productCategory: string
  previousReturns: number
}

export interface AgentResult {
  agentName: string
  success: boolean
  output: string
  processingTimeMs: number
  error?: string
}

export interface TicketResult {
  ticketId: string
  intent: TicketIntent
  sentimentScore: number
  sentimentFlag: boolean
  policyDecision: { eligible: boolean; reason: string }
  resolutionAction: ResolutionAction
  customerMessage: string
  escalated: boolean
  agentChain: AgentResult[]
  totalTimeMs: number
  resolvedAt: string
}

export interface SentimentResult {
  score: number
  flag: boolean
  reason: string
}

export interface TriageResult {
  intent: TicketIntent
  confidence: number
  summary: string
  urgency: "low" | "medium" | "high"
}

export interface PolicyResult {
  eligible: boolean
  reason: string
  recommended_action: "approve_return" | "deny_return" | "escalate" | "provide_info"
  fraud_risk: "low" | "medium" | "high"
}

export interface ResolutionResult {
  action: ResolutionAction
  details: string
  refundAmount: number | null
  estimatedDays: number | null
  trackingNumber: string | null
}

export interface CommunicationResult {
  subject: string
  message: string
  tone: "empathetic" | "informational" | "apologetic" | "positive"
}

export interface EscalationResult {
  priority: "low" | "medium" | "high" | "urgent"
  humanAgentInstructions: string
  contextSummary: string
  suggestedResolution: string
}