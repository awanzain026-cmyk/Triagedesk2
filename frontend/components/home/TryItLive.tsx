"use client"

import { useState } from "react"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"
import { Send, Loader2, CheckCircle, AlertCircle, Package } from "lucide-react"
import { products } from "@/lib/products"

interface TryItLiveProps {
  onSubmit: (data: FormData) => Promise<void>
  isLoading: boolean
  result: any
  reset: () => void
}

export function TryItLive({ onSubmit, isLoading, result, reset }: TryItLiveProps) {
  const reducedMotion = useReducedMotion()
  const [formData, setFormData] = useState({
    message: "",
    productId: "",
    orderValue: "99.99",
    daysSincePurchase: "5",
    productCategory: "General",
    previousReturns: "0"
  })

  const selectedProduct = formData.productId ? products.find(p => p.id === formData.productId) : null

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    if (name === "productId") {
      const product = products.find(p => p.id === value)
      setFormData(prev => ({
        ...prev,
        productId: value,
        productCategory: product?.category || "General",
        orderValue: product?.price.toString() || "99.99"
      }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    await onSubmit(new FormData(e.currentTarget))
  }

  const formatTime = (ms: number) => `${(ms / 1000).toFixed(1)}s`

  if (!result && !isLoading) {
    return (
      <section id="try-it-live" className="py-16 md:py-24">
        <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
            whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={reducedMotion ? undefined : { once: true }}
            transition={reducedMotion ? undefined : { duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Try It{" "}
              <span className="text-gradient">Live</span>
            </h2>
            <p className="text-white/50 max-w-2xl mx-auto">
              Submit a real support ticket and watch the 6-agent pipeline process it in real-time.
              Powered by Sodeom's free GPT-4o API.
            </p>
          </motion.div>

          <div className="max-w-2xl mx-auto">
            <form onSubmit={handleSubmit} className="glass rounded-2xl p-6 md:p-8 space-y-5">
              <div>
                <label htmlFor="message" className="block text-sm font-medium text-white/70 mb-2">
                  Customer Message <span className="text-alert">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={4}
                  placeholder='Describe the issue... e.g. "I want to return my order #12345 - it arrived damaged"'
                  className="w-full px-4 py-3 glass rounded-lg text-sm text-white placeholder-white/30 border border-white/10 focus:border-primary/50 focus:outline-none transition-colors resize-none"
                  onChange={handleChange}
                  value={formData.message}
                />
              </div>

              <div>
                <label htmlFor="productId" className="block text-sm font-medium text-white/70 mb-2">
                  Product <span className="text-alert">*</span>
                </label>
                <select
                  id="productId"
                  name="productId"
                  required
                  value={formData.productId}
                  onChange={handleChange}
                  className="w-full px-4 py-3 glass rounded-lg text-sm text-white border border-white/10 focus:border-primary/50 focus:outline-none transition-colors appearance-none bg-white/5"
                >
                  <option value="">Select a product...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>${p.price.toFixed(0)} - {p.name} ({p.category})</option>
                  ))}
                </select>
                {selectedProduct && (
                  <div className="mt-2 p-3 rounded-lg bg-white/5 border border-white/10 text-xs">
                    <div className="flex items-center gap-2 text-white/70 font-medium mb-1">
                      <Package className="w-3.5 h-3.5" />
                      {selectedProduct.name}
                    </div>
                    <div className="text-white/40">
                      ${selectedProduct.price.toFixed(2)} · {selectedProduct.category} · 
                      Return window: {selectedProduct.returnWindowDays}d · 
                      {selectedProduct.returnEligible ? (
                        <span className="text-success">Returnable</span>
                      ) : (
                        <span className="text-alert">Non-returnable</span>
                      )}
                      {selectedProduct.warrantyMonths && ` · ${selectedProduct.warrantyMonths}mo warranty`}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="orderValue" className="block text-sm font-medium text-white/70 mb-2">
                    Order Value ($)
                  </label>
                  <input
                    id="orderValue"
                    name="orderValue"
                    type="number"
                    step="0.01"
                    min="0"
                    className="w-full px-4 py-3 glass rounded-lg text-sm text-white placeholder-white/30 border border-white/10 focus:border-primary/50 focus:outline-none transition-colors"
                    onChange={handleChange}
                    value={formData.orderValue}
                  />
                </div>
                <div>
                  <label htmlFor="daysSincePurchase" className="block text-sm font-medium text-white/70 mb-2">
                    Days Since Purchase
                  </label>
                  <input
                    id="daysSincePurchase"
                    name="daysSincePurchase"
                    type="number"
                    min="0"
                    className="w-full px-4 py-3 glass rounded-lg text-sm text-white placeholder-white/30 border border-white/10 focus:border-primary/50 focus:outline-none transition-colors"
                    onChange={handleChange}
                    value={formData.daysSincePurchase}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="productCategory" className="block text-sm font-medium text-white/70 mb-2">
                    Product Category
                  </label>
                  <select
                    id="productCategory"
                    name="productCategory"
                    className="w-full px-4 py-3 glass rounded-lg text-sm text-white border border-white/10 focus:border-primary/50 focus:outline-none transition-colors appearance-none bg-white/5"
                    onChange={handleChange}
                    value={formData.productCategory}
                  >
                    <option value="General">General</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Clothing">Clothing</option>
                    <option value="Food">Food</option>
                    <option value="Software">Software</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="previousReturns" className="block text-sm font-medium text-white/70 mb-2">
                    Previous Returns
                  </label>
                  <input
                    id="previousReturns"
                    name="previousReturns"
                    type="number"
                    min="0"
                    className="w-full px-4 py-3 glass rounded-lg text-sm text-white placeholder-white/30 border border-white/10 focus:border-primary/50 focus:outline-none transition-colors"
                    onChange={handleChange}
                    value={formData.previousReturns}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !formData.message.trim()}
                className="w-full py-3.5 px-6 bg-primary text-white font-medium rounded-lg hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Submit Ticket
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="try-it-live" className="py-16 md:py-24">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
          whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={reducedMotion ? undefined : { once: true }}
          transition={reducedMotion ? undefined : { duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Try It{" "}
            <span className="text-gradient">Live</span>
          </h2>
        </motion.div>

        <div className="max-w-2xl mx-auto">
          <AnimatePresence mode="wait">
            {!isLoading && result && (
              <motion.div
                initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
                animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-3 py-1 text-[10px] font-medium rounded-full border ${
                    result.escalated 
                      ? "bg-alert/15 border-alert/30 text-alert" 
                      : "bg-success/15 border-success/30 text-success"
                  }`}>
                    {result.escalated ? "Escalated to Human" : "Auto-Resolved"}
                  </span>
                  <span className="px-3 py-1 text-[10px] font-medium rounded-full bg-primary/15 border border-primary/30 text-primary">
                    Intent: {result.intent.replace("_", " ")}
                  </span>
                  <span className="px-3 py-1 text-[10px] font-medium rounded-full bg-white/5 border border-white/10 text-white/60">
                    Resolved in {formatTime(result.totalTimeMs)}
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

                {result.agentChain && result.agentChain.length > 0 && (
                  <div className="glass rounded-xl p-4">
                    <div className="text-xs font-medium text-white/40 mb-3">Agent Chain Timeline</div>
                    <div className="space-y-2">
                      {result.agentChain.map((agent: any, i: number) => (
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
                            <CheckCircle className="w-4 h-4 text-success flex-shrink-0" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-alert flex-shrink-0" />
                          )}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="glass rounded-xl p-4">
                  <div className="text-xs font-medium text-white/40 mb-2">Customer Response</div>
                  <p className="text-sm text-white/90 leading-relaxed">{result.customerMessage}</p>
                </div>

                <div className="flex items-center gap-4 text-xs text-white/50">
                  <span>Ticket ID: {result.ticketId.slice(0, 8)}...</span>
                  <span>Resolution: {result.resolutionAction.replace("_", " ")}</span>
                </div>

                <button
                  onClick={reset}
                  className="w-full py-3 px-6 border border-white/20 text-white font-medium rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                >
                  Submit Another Ticket
                </button>
              </motion.div>
            )}

            {isLoading && (
              <motion.div
                initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
                animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                className="glass rounded-2xl p-6 md:p-8"
              >
                <div className="text-center mb-6">
                  <Loader2 className="w-12 h-12 animate-spin mx-auto text-primary mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">Agents Processing...</h3>
                  <p className="text-white/50">Running the 6-agent pipeline</p>
                </div>
                <div className="space-y-2">
                  {[
                    "Sentiment Monitor",
                    "Triage Orchestrator",
                    "Policy Agent",
                    "Resolution Agent",
                    "Communication Agent"
                  ].map((agent, i) => (
                    <motion.div
                      key={agent}
                      initial={reducedMotion ? undefined : { opacity: 0, x: -20 }}
                      animate={reducedMotion ? undefined : { opacity: 1, x: 0 }}
                      transition={reducedMotion ? undefined : { duration: 0.3, delay: i * 0.15 }}
                      className="flex items-center gap-3 p-3 rounded-lg bg-white/5"
                    >
                      <div className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold bg-primary/20 text-primary">
                        {i + 1}
                      </div>
                      <div className="font-medium text-white">{agent}</div>
                      <Loader2 className="w-4 h-4 animate-spin text-primary ml-auto" />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}