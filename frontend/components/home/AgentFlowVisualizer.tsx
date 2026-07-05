"use client"

import { useState } from "react"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"
import { Send, GitBranch, Shield, Zap, MessageSquare, AlertTriangle, Activity } from "lucide-react"

const agents = [
  { id: "triage", name: "Triage", color: "#6C63FF", icon: GitBranch },
  { id: "policy", name: "Policy", color: "#FFB800", icon: Shield },
  { id: "resolution", name: "Resolution", color: "#00FF94", icon: Zap },
  { id: "communication", name: "Comm", color: "#00D4FF", icon: MessageSquare },
  { id: "escalation", name: "Escalation", color: "#FF4757", icon: AlertTriangle },
  { id: "sentiment", name: "Sentiment", color: "#A855F7", icon: Activity },
]

type FlowPath = ("triage" | "policy" | "resolution" | "communication" | "escalation" | "sentiment")[]

function getFlowPath(input: string): FlowPath {
  const lower = input.toLowerCase()
  if (!lower) return []
  if (
    lower.includes("fraud") ||
    lower.includes("lawsuit") ||
    lower.includes("legal") ||
    lower.includes("lawyer") ||
    lower.includes("sue") ||
    lower.includes("chargeback")
  ) {
    return ["triage", "sentiment", "escalation"]
  }
  if (
    lower.includes("return") ||
    lower.includes("refund") ||
    lower.includes("exchange") ||
    lower.includes("cancel") ||
    lower.includes("replace")
  ) {
    return ["triage", "policy", "resolution", "communication"]
  }
  if (
    lower.includes("billing") ||
    lower.includes("charge") ||
    lower.includes("payment") ||
    lower.includes("invoice")
  ) {
    return ["triage", "sentiment", "escalation"]
  }
  if (
    lower.includes("sad") ||
    lower.includes("angry") ||
    lower.includes("frustrated") ||
    lower.includes("upset") ||
    lower.includes("terrible") ||
    lower.includes("awful")
  ) {
    return ["triage", "sentiment", "escalation"]
  }
  return ["triage", "communication"]
}

export function AgentFlowVisualizer() {
  const [input, setInput] = useState("")
  const [activePath, setActivePath] = useState<FlowPath>([])
  const [isAnimating, setIsAnimating] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [resolvedIn, setResolvedIn] = useState<string | null>(null)
  const reducedMotion = useReducedMotion()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isAnimating) return

    const path = getFlowPath(input.trim())
    setActivePath(path)
    setIsAnimating(true)
    setActiveIndex(-1)
    setResolvedIn(null)

    path.forEach((_, i) => {
      setTimeout(() => {
        setActiveIndex(i)
        if (i === path.length - 1) {
          const time = (0.3 + Math.random() * 2).toFixed(1)
          setTimeout(() => {
            setResolvedIn(`Resolved in ${time}s`)
            setIsAnimating(false)
          }, 600)
        }
      }, i * 600)
    })
  }

  return (
    <section id="demo" className="py-16 md:py-24">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
          whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={reducedMotion ? undefined : { once: true }}
          transition={reducedMotion ? undefined : { duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            See the{" "}
            <span className="text-gradient">Agent Flow</span> in Action
          </h2>
          <p className="text-white/50 max-w-2xl mx-auto">
            Type a customer message and watch how TriageDesk routes it through
            the right agents.
          </p>
        </motion.div>

        <div className="max-w-2xl mx-auto">
          <form onSubmit={handleSubmit} className="relative mb-10">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='e.g. "I want to return my order" or "This is fraud"'
              className="w-full px-5 py-4 pr-14 glass rounded-xl text-sm text-white placeholder-white/30 border border-white/10 focus:border-primary/50 focus:outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={isAnimating || !input.trim()}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2.5 bg-primary text-white rounded-lg hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          <div className="glass rounded-xl p-6 md:p-8">
            <div className="flex flex-wrap justify-center gap-3 md:gap-4">
              {agents.map((agent, i) => {
                const Icon = agent.icon
                const isActive = activePath.includes(agent.id as FlowPath[number])
                const activeIdx = activePath.indexOf(agent.id as FlowPath[number])
                const isCurrentlyAnimating = activeIdx <= activeIndex && activeIdx >= 0

                return (
                  <motion.div
                    key={agent.id}
                    className="flex flex-col items-center gap-2"
                    animate={
                      reducedMotion ? undefined : (
                        isCurrentlyAnimating
                          ? { scale: [1, 1.15, 1], y: [0, -8, 0] }
                          : {}
                      )
                    }
                    transition={reducedMotion ? undefined : { duration: 0.4 }}
                  >
                    <div
                      className={`p-3 rounded-xl transition-all duration-300 ${
                        isCurrentlyAnimating
                          ? "shadow-lg"
                          : "opacity-40"
                      }`}
                      style={{
                        backgroundColor: isCurrentlyAnimating
                          ? `${agent.color}25`
                          : "rgba(255,255,255,0.04)",
                        border: `1px solid ${
                          isCurrentlyAnimating
                            ? `${agent.color}50`
                            : "rgba(255,255,255,0.08)"
                        }`,
                        boxShadow: isCurrentlyAnimating
                          ? `0 0 20px ${agent.color}30`
                          : "none",
                      }}
                    >
                      <Icon
                        className="w-5 h-5 md:w-6 md:h-6"
                        style={{
                          color: isCurrentlyAnimating
                            ? agent.color
                            : "rgba(255,255,255,0.3)",
                        }}
                      />
                    </div>
                    <span
                      className="text-[10px] md:text-xs font-medium"
                      style={{
                        color: isCurrentlyAnimating
                          ? agent.color
                          : "rgba(255,255,255,0.3)",
                      }}
                    >
                      {agent.name}
                    </span>
                  </motion.div>
                )
              })}
            </div>

            {activePath.length > 0 && (
              <div className="flex items-center justify-center gap-2 mt-4 text-xs text-white/40">
                {activePath.map((id, i) => {
                  const agent = agents.find((a) => a.id === id)
                  return (
                    <span key={id} className="flex items-center gap-1">
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{
                          backgroundColor: i <= activeIndex ? agent?.color : "rgba(255,255,255,0.2)",
                        }}
                      />
                      <span>{agent?.name}</span>
                      {i < activePath.length - 1 && (
                        <span className="mx-1 text-white/20">→</span>
                      )}
                    </span>
                  )
                })}
              </div>
            )}

            <AnimatePresence>
              {resolvedIn && (
                <motion.div
                  initial={reducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
                  animate={reducedMotion ? undefined : { opacity: 1, scale: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
                  className="mt-6 text-center"
                >
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-success/10 border border-success/20 text-success text-sm font-medium">
                    <span className="w-2 h-2 rounded-full bg-success animate-pulse-glow" />
                    {resolvedIn}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
