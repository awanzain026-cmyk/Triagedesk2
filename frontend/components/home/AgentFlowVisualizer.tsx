"use client"

import { useState } from "react"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"
import { Send, GitBranch, Shield, Zap, MessageSquare, AlertTriangle, Activity, Loader2, CheckCircle, XCircle, ChevronDown, ChevronUp } from "lucide-react"

const agents = [
  { id: "triage", name: "Triage", color: "#6C63FF", icon: GitBranch },
  { id: "policy", name: "Policy", color: "#FFB800", icon: Shield },
  { id: "resolution", name: "Resolution", color: "#00FF94", icon: Zap },
  { id: "communication", name: "Comm", color: "#00D4FF", icon: MessageSquare },
  { id: "escalation", name: "Escalation", color: "#FF4757", icon: AlertTriangle },
  { id: "sentiment", name: "Sentiment", color: "#A855F7", icon: Activity },
]

export function AgentFlowVisualizer() {
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [activeAgentIndex, setActiveAgentIndex] = useState(-1)
  const [showDetails, setShowDetails] = useState(false)
  const reducedMotion = useReducedMotion()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    setIsLoading(true)
    setResult(null)
    setActiveAgentIndex(-1)
    setShowDetails(false)

    try {
      const response = await fetch("/api/ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: "DEMO-USER",
          customerName: "Demo Customer",
          message: input.trim(),
          orderId: "ORD-DEMO-001",
          orderValue: 149.99,
          daysSincePurchase: 12,
          productCategory: "Electronics",
          previousReturns: 0
        })
      })

      const data = await response.json()
      setResult(data)

      // Animate through agentChain
      if (data.agentChain) {
        for (let i = 0; i < data.agentChain.length; i++) {
          setActiveAgentIndex(i)
          await new Promise(r => setTimeout(r, reducedMotion ? 100 : 350))
        }
      }
      setShowDetails(true)
    } catch (error: any) {
      console.error("API Error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getAgentStatus = (agentId: string) => {
    if (!result?.agentChain) return "idle"
    const idx = result.agentChain.findIndex((a: any) => 
      a.agentName.toLowerCase().includes(agentId.toLowerCase()) ||
      (agentId === "triage" && a.agentName.includes("Triage")) ||
      (agentId === "policy" && a.agentName.includes("Policy")) ||
      (agentId === "resolution" && a.agentName.includes("Resolution")) ||
      (agentId === "communication" && a.agentName.includes("Communication")) ||
      (agentId === "escalation" && a.agentName.includes("Escalation")) ||
      (agentId === "sentiment" && a.agentName.includes("Sentiment"))
    )
    if (idx === -1) return "idle"
    if (idx < activeAgentIndex) return "completed"
    if (idx === activeAgentIndex && isLoading) return "active"
    return "pending"
  }

  const formatTime = (ms: number) => `${(ms / 1000).toFixed(1)}s`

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
            the right agents in real-time.
          </p>
        </motion.div>

        <div className="max-w-2xl mx-auto">
          <form onSubmit={handleSubmit} className="relative mb-10">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Describe the issue... e.g. "I want to return my order #12345 - it arrived damaged"'
              className="w-full px-5 py-4 pr-14 glass rounded-xl text-sm text-white placeholder-white/30 border border-white/10 focus:border-primary/50 focus:outline-none transition-colors resize-none min-h-[80px]"
              rows={3}
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="absolute right-2.5 bottom-2.5 p-2.5 bg-primary text-white rounded-lg hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </form>

          <div className="glass rounded-xl p-6 md:p-8">
            <div className="flex flex-wrap justify-center gap-3 md:gap-4 mb-6">
              {agents.map((agent, i) => {
                const Icon = agent.icon
                const status = getAgentStatus(agent.id)
                const isActive = status === "active"
                const isCompleted = status === "completed"

                return (
                  <motion.div
                    key={agent.id}
                    className="flex flex-col items-center gap-2"
                    animate={
                      reducedMotion ? undefined : (
                        isActive
                          ? { scale: [1, 1.15, 1], y: [0, -8, 0] }
                          : {}
                      )
                    }
                    transition={reducedMotion ? undefined : { duration: 0.4, repeat: isActive ? Infinity : 0 }}
                  >
                    <div
                      className={`p-3 rounded-xl transition-all duration-300 ${
                        isActive ? "shadow-lg" : isCompleted ? "opacity-100" : "opacity-40"
                      }`}
                      style={{
                        backgroundColor: isActive || isCompleted
                          ? `${agent.color}25`
                          : "rgba(255,255,255,0.04)",
                        border: `1px solid ${
                          isActive
                            ? `${agent.color}50`
                            : isCompleted
                            ? `${agent.color}30`
                            : "rgba(255,255,255,0.08)"
                        }`,
                        boxShadow: isActive
                          ? `0 0 20px ${agent.color}30`
                          : isCompleted
                          ? `0 0 10px ${agent.color}20`
                          : "none",
                      }}
                    >
                      {isLoading && !isCompleted && status !== "active" ? (
                        <Loader2 className="w-5 h-5 animate-spin" style={{ color: agent.color }} />
                      ) : isCompleted ? (
                        <CheckCircle className="w-5 h-5" style={{ color: agent.color }} />
                      ) : (
                        <Icon
                          className="w-5 h-5 md:w-6 md:h-6"
                          style={{
                            color: isActive || isCompleted
                              ? agent.color
                              : "rgba(255,255,255,0.3)",
                          }}
                        />
                      )}
                    </div>
                    <span
                      className={`text-[10px] md:text-xs font-medium ${isActive || isCompleted ? "" : "text-white/30"}`}
                      style={{
                        color: isActive || isCompleted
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

            {result?.agentChain && result.agentChain.length > 0 && (
              <div className="border-t border-white/10 pt-4 mb-4">
                <button
                  onClick={() => setShowDetails(!showDetails)}
                  className="flex items-center justify-center gap-2 text-sm text-white/60 hover:text-white transition-colors cursor-pointer"
                >
                  <span>Agent Chain Details</span>
                  {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                <AnimatePresence>
                  {showDetails && (
                    <motion.div
                      initial={reducedMotion ? undefined : { height: 0, opacity: 0 }}
                      animate={reducedMotion ? undefined : { height: "auto", opacity: 1 }}
                      exit={reducedMotion ? undefined : { height: 0, opacity: 0 }}
                      className="overflow-hidden mt-4"
                    >
                      <div className="space-y-2 text-xs">
                        {result.agentChain.map((agent: any, i: number) => (
                          <div
                            key={agent.agentName}
                            className="flex items-start gap-3 p-3 rounded-lg bg-white/5"
                          >
                            <div className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold"
                              style={{ backgroundColor: agents[i % agents.length]?.color || "#6C63FF" }}
                            >
                              {i + 1}
                            </div>
                            <div className="flex-1">
                              <div className="font-medium text-white">{agent.agentName}</div>
                              <div className="text-white/50 mt-0.5">{agent.output}</div>
                              <div className="text-white/30 mt-1">{formatTime(agent.processingTimeMs)}</div>
                            </div>
                            {agent.success ? (
                              <CheckCircle className="w-4 h-4 text-success flex-shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 text-alert flex-shrink-0" />
                            )}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            <AnimatePresence>
              {result && showDetails && (
                <motion.div
                  initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
                  animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -20 }}
                  className="mt-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 text-[10px] font-medium rounded-full border"
                      style={{
                        backgroundColor: result.escalated ? "rgba(255,71,87,0.15)" : "rgba(0,255,148,0.15)",
                        borderColor: result.escalated ? "rgba(255,71,87,0.3)" : "rgba(0,255,148,0.3)",
                        color: result.escalated ? "#FF4757" : "#00FF94"
                      }}
                    >
                      {result.escalated ? "Escalated to Human" : "Auto-Resolved"}
                    </span>
                    <span className="px-3 py-1 text-[10px] font-medium rounded-full bg-primary/15 border border-primary/30 text-primary">
                      Intent: {result.intent.replace("_", " ")}
                    </span>
                    <span className="px-3 py-1 text-[10px] font-medium rounded-full bg-white/5 border border-white/10 text-white/60">
                      Resolved in {(result.totalTimeMs / 1000).toFixed(1)}s
                    </span>
                  </div>

                  <div className="p-4 rounded-lg bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-2 h-2 rounded-full" style={{ 
                        backgroundColor: result.sentimentFlag ? "#FF4757" : result.sentimentScore > 0.4 ? "#FFB800" : "#00FF94" 
                      }} />
                      <span className="text-xs font-medium text-white">Sentiment Score: {(result.sentimentScore * 100).toFixed(0)}%</span>
                      {result.sentimentFlag && <span className="text-xs text-alert">⚠ High distress</span>}
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <motion.div
                        initial={reducedMotion ? undefined : { width: 0 }}
                        animate={reducedMotion ? undefined : { width: `${result.sentimentScore * 100}%` }}
                        transition={reducedMotion ? undefined : { duration: 0.5, delay: 0.2 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: result.sentimentFlag ? "#FF4757" : result.sentimentScore > 0.4 ? "#FFB800" : "#00FF94" }}
                      />
                    </div>
                  </div>

                  <div className="glass rounded-lg p-4">
                    <div className="text-xs font-medium text-white/40 mb-2">Customer Response</div>
                    <p className="text-sm text-white/90 leading-relaxed">{result.customerMessage}</p>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-white/50">
                    <span>Ticket ID: {result.ticketId.slice(0, 8)}...</span>
                    <span>Resolution: {result.resolutionAction.replace("_", " ")}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {!result && !isLoading && (
              <div className="text-center py-8 text-white/30">
                <p>Enter a customer message above to see the live agent pipeline in action</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}