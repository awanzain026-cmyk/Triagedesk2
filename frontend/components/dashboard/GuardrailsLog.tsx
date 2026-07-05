"use client"

import { useState, useEffect } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { GlassCard } from "@/components/shared/GlassCard"
import { AlertCircle, CheckCircle, AlertTriangle, Zap } from "lucide-react"

interface GuardrailEvent {
  id: string
  timestamp: string
  type: "PII Stripped" | "Sentiment Flag" | "Refund Cap" | "Fraud Signal" | "Brand Voice"
  ticketId: string
  action: "blocked" | "warned" | "passed"
  details: string
}

const MOCK_EVENTS: GuardrailEvent[] = [
  { id: "E001", timestamp: "2024-01-15 14:32:18", type: "PII Stripped", ticketId: "TK-7842", action: "blocked", details: "Credit card number removed from message" },
  { id: "E002", timestamp: "2024-01-15 14:28:45", type: "Sentiment Flag", ticketId: "TK-7839", action: "warned", details: "Score 0.82 - Escalated to human" },
  { id: "E003", timestamp: "2024-01-15 14:22:11", type: "Refund Cap", ticketId: "TK-7835", action: "blocked", details: "Requested $1,299 refund exceeds $500 cap" },
  { id: "E004", timestamp: "2024-01-15 14:18:33", type: "Fraud Signal", ticketId: "TK-7831", action: "warned", details: "Customer has 5 previous returns - high risk" },
  { id: "E005", timestamp: "2024-01-15 14:12:07", type: "Brand Voice", ticketId: "TK-7828", action: "passed", details: "Response tone validated as empathetic" },
  { id: "E006", timestamp: "2024-01-15 14:05:42", type: "PII Stripped", ticketId: "TK-7824", action: "blocked", details: "SSN pattern detected and redacted" },
  { id: "E007", timestamp: "2024-01-15 13:58:19", type: "Sentiment Flag", ticketId: "TK-7820", action: "warned", details: "Score 0.76 - Priority queue" },
  { id: "E008", timestamp: "2024-01-15 13:52:04", type: "Refund Cap", ticketId: "TK-7815", action: "passed", details: "Refund $249 within policy limits" },
  { id: "E009", timestamp: "2024-01-15 13:45:31", type: "Fraud Signal", ticketId: "TK-7810", action: "blocked", details: "Chargeback pattern detected" },
  { id: "E010", timestamp: "2024-01-15 13:38:55", type: "Brand Voice", ticketId: "TK-7805", action: "passed", details: "Communication draft approved" },
]

export function GuardrailsLog() {
  const [events, setEvents] = useState<GuardrailEvent[]>(MOCK_EVENTS)
  const [newEventId, setNewEventId] = useState<string | null>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const handleNewEvent = (e: CustomEvent<GuardrailEvent>) => {
      setEvents(prev => [e.detail, ...prev.slice(0, 9)])
      setNewEventId(e.detail.id)
      setTimeout(() => setNewEventId(null), 3000)
    }
    window.addEventListener("guardrail-event", handleNewEvent as EventListener)
    return () => window.removeEventListener("guardrail-event", handleNewEvent as EventListener)
  }, [])

  return (
    <GlassCard className="h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Zap className="w-4 h-4 text-primary" />
          Guardrails Log
        </h3>
        <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-primary/15 border border-primary/30 text-primary">
          Real-time
        </span>
      </div>

      <div className="space-y-2 max-h-80 overflow-y-auto">
        {events.map((event, i) => {
          const isNew = event.id === newEventId
          const isBlocked = event.action === "blocked"
          const isWarned = event.action === "warned"

          return (
            <motion.div
              key={event.id}
              initial={reducedMotion ? undefined : { opacity: 0, x: -20 }}
              animate={reducedMotion ? undefined : { opacity: 1, x: 0 }}
              transition={reducedMotion ? undefined : { duration: 0.3, delay: i * 0.05 }}
              className={`flex items-start gap-3 p-3 rounded-lg transition-all duration-300 ${
                isNew ? "bg-primary/10 border border-primary/30" : "bg-white/5 hover:bg-white/[0.07]"
              }`}
            >
              <div
                className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-[11px]"
                style={{
                  backgroundColor: isBlocked ? "rgba(255,71,87,0.2)" : isWarned ? "rgba(255,184,0,0.2)" : "rgba(0,255,148,0.2)"
                }}
              >
                {isBlocked ? (
                  <AlertCircle className="w-4 h-4" style={{ color: "#FF4757" }} />
                ) : isWarned ? (
                  <AlertTriangle className="w-4 h-4" style={{ color: "#FFB800" }} />
                ) : (
                  <CheckCircle className="w-4 h-4" style={{ color: "#00FF94" }} />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-white/40">{event.timestamp}</span>
                  <span className={`px-1.5 py-0.5 text-[9px] font-medium rounded border ${
                    isBlocked ? "bg-alert/15 text-alert border-alert/30" :
                    isWarned ? "bg-warning/15 text-warning border-warning/30" :
                    "bg-success/15 text-success border-success/30"
                  }`}>
                    {event.action.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-medium text-white/70">{event.type}</span>
                  <span className="text-[10px] font-mono text-primary/80">{event.ticketId}</span>
                </div>
                <div className="text-[10px] text-white/50 mt-1">{event.details}</div>
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-2 text-xs text-white/40">
        <span className="w-2 h-2 rounded-full bg-alert animate-pulse" />
        <span>Live updates enabled</span>
      </div>
    </GlassCard>
  )
}