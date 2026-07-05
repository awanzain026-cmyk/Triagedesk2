"use server"

import { randomUUID } from "crypto"
import { CustomerTicket, TicketResult, AgentResult } from "@/lib/types/ticket"
import { runSentimentAgent } from "./agents/sentimentAgent"
import { runTriageAgent } from "./agents/triageAgent"
import { runPolicyAgent } from "./agents/policyAgent"
import { runResolutionAgent } from "./agents/resolutionAgent"
import { runCommunicationAgent } from "./agents/communicationAgent"
import { runEscalationAgent } from "./agents/escalationAgent"

export async function runAgentPipeline(ticket: CustomerTicket): Promise<TicketResult> {
  const startTime = Date.now()
  const agentChain: AgentResult[] = []

  // Step 1: Sentiment Monitor (runs first, can override routing)
  const sentimentStart = Date.now()
  const sentiment = await runSentimentAgent(ticket.message)
  agentChain.push({
    agentName: "Sentiment Monitor",
    success: true,
    output: `Score: ${sentiment.score.toFixed(2)} | Flag: ${sentiment.flag} | ${sentiment.reason}`,
    processingTimeMs: Date.now() - sentimentStart
  })

  // Step 2: Triage Orchestrator
  const triageStart = Date.now()
  const triage = await runTriageAgent(ticket.message)
  agentChain.push({
    agentName: "Triage Orchestrator",
    success: true,
    output: `Intent: ${triage.intent} | Urgency: ${triage.urgency} | ${triage.summary}`,
    processingTimeMs: Date.now() - triageStart
  })

  // Step 3: If sentiment flagged OR high urgency → escalate immediately
  if (sentiment.flag || triage.urgency === "high") {
    const escalationStart = Date.now()
    const escalation = await runEscalationAgent({
      ticket,
      reason: sentiment.flag ? "High emotional distress detected" : "High urgency case",
      agentChain
    })
    agentChain.push({
      agentName: "Escalation Agent",
      success: true,
      output: `Priority: ${escalation.priority} | ${escalation.humanAgentInstructions}`,
      processingTimeMs: Date.now() - escalationStart
    })

    return {
      ticketId: randomUUID(),
      intent: triage.intent,
      sentimentScore: sentiment.score,
      sentimentFlag: sentiment.flag,
      policyDecision: { eligible: false, reason: "Escalated before policy check" },
      resolutionAction: "escalated_to_human",
      customerMessage: "Your case has been escalated to our senior support team. You will hear from us within 2 hours.",
      escalated: true,
      agentChain,
      totalTimeMs: Date.now() - startTime,
      resolvedAt: new Date().toISOString()
    }
  }

  // Step 4: Policy Agent
  const policyStart = Date.now()
  const policy = await runPolicyAgent({ ticket, intent: triage.intent })
  agentChain.push({
    agentName: "Policy Agent",
    success: true,
    output: `Eligible: ${policy.eligible} | ${policy.reason} | Fraud Risk: ${policy.fraud_risk}`,
    processingTimeMs: Date.now() - policyStart
  })

  // Step 5: If escalation recommended by policy
  if (policy.recommended_action === "escalate" || policy.fraud_risk === "high") {
    const escalationStart = Date.now()
    const escalation = await runEscalationAgent({
      ticket,
      reason: `Policy escalation: ${policy.reason}`,
      agentChain
    })
    agentChain.push({
      agentName: "Escalation Agent",
      success: true,
      output: `Priority: ${escalation.priority} | ${escalation.humanAgentInstructions}`,
      processingTimeMs: Date.now() - escalationStart
    })

    return {
      ticketId: randomUUID(),
      intent: triage.intent,
      sentimentScore: sentiment.score,
      sentimentFlag: sentiment.flag,
      policyDecision: { eligible: policy.eligible, reason: policy.reason },
      resolutionAction: "escalated_to_human",
      customerMessage: escalation.humanAgentInstructions,
      escalated: true,
      agentChain,
      totalTimeMs: Date.now() - startTime,
      resolvedAt: new Date().toISOString()
    }
  }

  // Step 6: Resolution Agent
  const resolutionStart = Date.now()
  const resolution = await runResolutionAgent({ ticket, policyDecision: policy, intent: triage.intent })
  agentChain.push({
    agentName: "Resolution Agent",
    success: true,
    output: `Action: ${resolution.action} | ${resolution.details}`,
    processingTimeMs: Date.now() - resolutionStart
  })

  // Step 7: Communication Agent
  const commStart = Date.now()
  const communication = await runCommunicationAgent({ ticket, resolution, intent: triage.intent })
  agentChain.push({
    agentName: "Communication Agent",
    success: true,
    output: `Tone: ${communication.tone} | Subject: ${communication.subject}`,
    processingTimeMs: Date.now() - commStart
  })

  return {
    ticketId: randomUUID(),
    intent: triage.intent,
    sentimentScore: sentiment.score,
    sentimentFlag: sentiment.flag,
    policyDecision: { eligible: policy.eligible, reason: policy.reason },
    resolutionAction: resolution.action,
    customerMessage: communication.message,
    escalated: false,
    agentChain,
    totalTimeMs: Date.now() - startTime,
    resolvedAt: new Date().toISOString()
  }
}