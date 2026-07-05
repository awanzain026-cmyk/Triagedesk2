"use client"

import { useState } from "react"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"
import { GlassCard } from "@/components/shared/GlassCard"
import { AgentBadge } from "@/components/shared/AgentBadge"
import { conversations } from "@/lib/mockData"
import { ChevronDown, ChevronRight } from "lucide-react"

const filters = ["All", "Active", "Escalated", "Resolved"] as const

export function ConversationFeed() {
  const [activeFilter, setActiveFilter] = useState<string>("All")
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const reducedMotion = useReducedMotion()

  const filtered = conversations.filter((c) => {
    if (activeFilter === "All") return true
    return c.status === activeFilter
  })

  const typeStyles: Record<string, string> = {
    "Return Request": "bg-primary/10 text-primary border-primary/20",
    "Order Status": "bg-accent/10 text-accent border-accent/20",
    "Billing Dispute": "bg-alert/10 text-alert border-alert/20",
    General: "bg-white/5 text-white/60 border-white/10",
  }

  const statusStyles: Record<string, string> = {
    Active: "bg-success/10 text-success border-success/20",
    Resolved: "bg-white/5 text-white/40 border-white/10",
    Escalated: "bg-alert/10 text-alert border-alert/20",
  }

  return (
    <GlassCard className="flex-1 min-w-0">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold">Live Conversations</h3>
        <div className="flex gap-1">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-2.5 py-1 text-[11px] rounded-lg font-medium transition-all duration-200 cursor-pointer ${
                activeFilter === f
                  ? "bg-primary/15 text-primary border border-primary/20"
                  : "text-white/40 hover:text-white/70 border border-transparent"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {filtered.map((conv) => (
            <motion.div
              key={conv.id}
              layout
              initial={reducedMotion ? undefined : { opacity: 0, y: -10 }}
              animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
              transition={reducedMotion ? undefined : { duration: 0.2 }}
            >
              <div
                onClick={() =>
                  setExpandedId(expandedId === conv.id ? null : conv.id)
                }
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
              >
                <button className="text-white/20 hover:text-white/60 cursor-pointer">
                  {expandedId === conv.id ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                </button>

                <span className="text-xs text-white/40 w-20 font-mono">
                  {conv.customerName}
                </span>

                <span
                  className={`px-2 py-0.5 text-[10px] font-medium rounded-full border ${typeStyles[conv.type] ?? ""}`}
                >
                  {conv.type}
                </span>

                <div className="flex-1">
                  <AgentBadge name={conv.currentAgent} color={conv.agentColor} />
                </div>

                <span
                  className={`px-2 py-0.5 text-[10px] font-medium rounded-full border ${statusStyles[conv.status] ?? ""}`}
                >
                  {conv.status}
                </span>

                <span className="text-[10px] text-white/30 font-mono">
                  {conv.timeElapsed}
                </span>
              </div>

              <AnimatePresence>
                {expandedId === conv.id && (
                  <motion.div
                    initial={reducedMotion ? undefined : { height: 0, opacity: 0 }}
                    animate={reducedMotion ? undefined : { height: "auto", opacity: 1 }}
                    exit={reducedMotion ? undefined : { height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-3 pb-3 pt-1 ml-8 border-l border-white/5 space-y-1.5">
                      {conv.handoffChain.map((hop, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary/50" />
                          <span className="text-white/50">{hop.agent}</span>
                          <span className="text-white/20 font-mono">
                            {hop.timestamp}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </GlassCard>
  )
}
