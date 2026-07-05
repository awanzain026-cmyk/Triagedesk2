"use client"

import { useState } from "react"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"
import { GlassCard } from "@/components/shared/GlassCard"
import { AgentBadge } from "@/components/shared/AgentBadge"
import { conversations } from "@/lib/mockData"
import { ChevronDown, ChevronRight, Plus, Loader2, Send, X } from "lucide-react"

const filters = ["All", "Active", "Escalated", "Resolved"] as const

export function ConversationFeed() {
  const [activeFilter, setActiveFilter] = useState<string>("All")
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [showTestModal, setShowTestModal] = useState(false)
  const [isTesting, setIsTesting] = useState(false)
  const [testResult, setTestResult] = useState<any>(null)
  const [testFormData, setTestFormData] = useState({
    message: "",
    orderValue: "99.99",
    daysSincePurchase: "5",
    productCategory: "General",
    previousReturns: "0"
  })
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

  const formatTime = (ms: number) => `${(ms / 1000).toFixed(1)}s`

  const handleTestSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!testFormData.message.trim()) return

    setIsTesting(true)
    setTestResult(null)

    try {
      const response = await fetch("/api/ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: "DEMO-USER",
          customerName: "Demo Customer",
          message: testFormData.message,
          orderId: "ORD-DEMO-001",
          orderValue: parseFloat(testFormData.orderValue),
          daysSincePurchase: parseInt(testFormData.daysSincePurchase),
          productCategory: testFormData.productCategory,
          previousReturns: parseInt(testFormData.previousReturns)
        })
      })
      const data = await response.json()
      setTestResult(data)
    } catch (error) {
      console.error("Test API Error:", error)
    } finally {
      setIsTesting(false)
    }
  }

  const handleTestChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setTestFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const closeModal = () => {
    setShowTestModal(false)
    setTestResult(null)
    setTestFormData({
      message: "",
      orderValue: "99.99",
      daysSincePurchase: "5",
      productCategory: "General",
      previousReturns: "0"
    })
  }

  return (
    <>
      <GlassCard className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold">Live Conversations</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowTestModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/15 border border-primary/30 text-primary text-xs font-medium rounded-lg hover:bg-primary/25 transition-all duration-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Test Live Agent
            </button>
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

      <AnimatePresence>
        {showTestModal && (
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0 }}
            animate={reducedMotion ? undefined : { opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={closeModal}
          >
            <motion.div
              initial={reducedMotion ? undefined : { opacity: 0, scale: 0.95, y: 20 }}
              animate={reducedMotion ? undefined : { opacity: 1, scale: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="glass rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">Test Live Agent Pipeline</h3>
                <button
                  onClick={closeModal}
                  className="p-1 text-white/40 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {!testResult && !isTesting ? (
                <form onSubmit={handleTestSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="test-message" className="block text-xs text-white/40 mb-1.5">
                      Customer Message <span className="text-alert">*</span>
                    </label>
                    <textarea
                      id="test-message"
                      name="message"
                      required
                      rows={4}
                      placeholder='e.g. "I want to return my order #12345 - it arrived damaged"'
                      className="w-full px-3.5 py-2.5 glass rounded-lg text-sm text-white placeholder-white/20 border border-white/10 focus:border-primary/50 focus:outline-none transition-colors resize-none"
                      onChange={handleTestChange}
                      value={testFormData.message}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="test-orderValue" className="block text-xs text-white/40 mb-1.5">
                        Order Value ($)
                      </label>
                      <input
                        id="test-orderValue"
                        name="orderValue"
                        type="number"
                        step="0.01"
                        min="0"
                        className="w-full px-3.5 py-2.5 glass rounded-lg text-sm text-white border border-white/10 focus:border-primary/50 focus:outline-none transition-colors"
                        onChange={handleTestChange}
                        value={testFormData.orderValue}
                      />
                    </div>
                    <div>
                      <label htmlFor="test-daysSincePurchase" className="block text-xs text-white/40 mb-1.5">
                        Days Since Purchase
                      </label>
                      <input
                        id="test-daysSincePurchase"
                        name="daysSincePurchase"
                        type="number"
                        min="0"
                        className="w-full px-3.5 py-2.5 glass rounded-lg text-sm text-white border border-white/10 focus:border-primary/50 focus:outline-none transition-colors"
                        onChange={handleTestChange}
                        value={testFormData.daysSincePurchase}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="test-productCategory" className="block text-xs text-white/40 mb-1.5">
                        Product Category
                      </label>
                      <select
                        id="test-productCategory"
                        name="productCategory"
                        className="w-full px-3.5 py-2.5 glass rounded-lg text-sm text-white border border-white/10 focus:border-primary/50 focus:outline-none transition-colors appearance-none bg-white/5"
                        onChange={handleTestChange}
                        value={testFormData.productCategory}
                      >
                        <option value="General">General</option>
                        <option value="Electronics">Electronics</option>
                        <option value="Clothing">Clothing</option>
                        <option value="Food">Food</option>
                        <option value="Software">Software</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="test-previousReturns" className="block text-xs text-white/40 mb-1.5">
                        Previous Returns
                      </label>
                      <input
                        id="test-previousReturns"
                        name="previousReturns"
                        type="number"
                        min="0"
                        className="w-full px-3.5 py-2.5 glass rounded-lg text-sm text-white border border-white/10 focus:border-primary/50 focus:outline-none transition-colors"
                        onChange={handleTestChange}
                        value={testFormData.previousReturns}
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="flex-1 px-4 py-2.5 text-sm text-white/60 border border-white/10 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isTesting || !testFormData.message.trim()}
                      className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
                    >
                      {isTesting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Run Pipeline
                        </>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-3 py-1 text-[10px] font-medium rounded-full border ${
                      testResult.escalated 
                        ? "bg-alert/15 border-alert/30 text-alert" 
                        : "bg-success/15 border-success/30 text-success"
                    }`}>
                      {testResult.escalated ? "Escalated to Human" : "Auto-Resolved"}
                    </span>
                    <span className="px-3 py-1 text-[10px] font-medium rounded-full bg-primary/15 border border-primary/30 text-primary">
                      Intent: {testResult.intent.replace("_", " ")}
                    </span>
                    <span className="px-3 py-1 text-[10px] font-medium rounded-full bg-white/5 border border-white/10 text-white/60">
                      Resolved in {formatTime(testResult.totalTimeMs)}
                    </span>
                  </div>

                  <div className="p-4 rounded-lg bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-2 h-2 rounded-full" style={{ 
                        backgroundColor: testResult.sentimentFlag ? "#FF4757" : testResult.sentimentScore > 0.4 ? "#FFB800" : "#00FF94" 
                      }} />
                      <span className="text-xs font-medium text-white">Sentiment Score: {(testResult.sentimentScore * 100).toFixed(0)}%</span>
                      {testResult.sentimentFlag && <span className="text-xs text-alert">⚠ High distress</span>}
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <motion.div
                        initial={reducedMotion ? undefined : { width: 0 }}
                        animate={reducedMotion ? undefined : { width: `${testResult.sentimentScore * 100}%` }}
                        transition={reducedMotion ? undefined : { duration: 0.5, delay: 0.2 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: testResult.sentimentFlag ? "#FF4757" : testResult.sentimentScore > 0.4 ? "#FFB800" : "#00FF94" }}
                      />
                    </div>
                  </div>

                  {testResult.agentChain && testResult.agentChain.length > 0 && (
                    <div className="glass rounded-xl p-4">
                      <div className="text-xs font-medium text-white/40 mb-3">Agent Chain Timeline</div>
                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {testResult.agentChain.map((agent: any, i: number) => (
                          <motion.div
                            key={agent.agentName}
                            initial={reducedMotion ? undefined : { opacity: 0, x: -20 }}
                            animate={reducedMotion ? undefined : { opacity: 1, x: 0 }}
                            transition={reducedMotion ? undefined : { duration: 0.3, delay: i * 0.1 }}
                            className="flex items-start gap-3 p-3 rounded-lg bg-white/5"
                          >
                            <div className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold bg-primary/20 text-primary">
                              {i + 1}
                            </div>
                            <div className="flex-1">
                              <div className="font-medium text-white">{agent.agentName}</div>
                              <div className="text-white/50 mt-0.5 text-sm">{agent.output}</div>
                              <div className="text-white/30 mt-1 text-xs">{formatTime(agent.processingTimeMs)}</div>
                            </div>
                            {agent.success ? (
                              <span className="w-4 h-4 text-success flex-shrink-0">✓</span>
                            ) : (
                              <span className="w-4 h-4 text-alert flex-shrink-0">✗</span>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="glass rounded-xl p-4">
                    <div className="text-xs font-medium text-white/40 mb-2">Customer Response</div>
                    <p className="text-sm text-white/90 leading-relaxed">{testResult.customerMessage}</p>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-white/50">
                    <span>Ticket ID: {testResult.ticketId.slice(0, 8)}...</span>
                    <span>Resolution: {testResult.resolutionAction.replace("_", " ")}</span>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={closeModal}
                      className="flex-1 px-4 py-2.5 text-sm text-white/60 border border-white/10 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      onClick={() => {
                        setTestResult(null)
                        setTestFormData({
                          message: "",
                          orderValue: "99.99",
                          daysSincePurchase: "5",
                          productCategory: "General",
                          previousReturns: "0"
                        })
                      }}
                      className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-600 transition-all duration-200 cursor-pointer"
                    >
                      Test Another
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}