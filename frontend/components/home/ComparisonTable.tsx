"use client"

import { useRef } from "react"
import { motion, useInView, useReducedMotion } from "framer-motion"
import { XCircle, CheckCircle } from "lucide-react"
import { PAIN_VS_GAIN } from "@/lib/constants"

function CountUp({ value, suffix = "" }: { value: string; suffix?: string }) {
  return (
    <span className="text-success font-semibold">
      {value}{suffix}
    </span>
  )
}

export function ComparisonTable() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })
  const reducedMotion = useReducedMotion()

  return (
    <section id="features" className="py-16 md:py-24">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
          whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={reducedMotion ? undefined : { once: true }}
          transition={reducedMotion ? undefined : { duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Without AI vs{" "}
            <span className="text-gradient">With TriageDesk</span>
          </h2>
          <p className="text-white/50 max-w-2xl mx-auto">
            See the difference six specialized AI agents make in your support operation.
          </p>
        </motion.div>

        <div ref={ref} className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, x: -30 }}
            animate={reducedMotion ? undefined : (isInView ? { opacity: 1, x: 0 } : {})}
            transition={reducedMotion ? undefined : { duration: 0.5, delay: 0.1 }}
            className="glass rounded-xl overflow-hidden"
          >
            <div className="px-6 py-4 bg-alert/10 border-b border-alert/20">
              <h3 className="text-lg font-semibold text-alert flex items-center gap-2">
                <XCircle className="w-5 h-5" />
                Without AI Agents
              </h3>
            </div>
            <div className="p-6 space-y-5">
              {PAIN_VS_GAIN.map((row) => (
                <div key={row.metric} className="flex justify-between items-center">
                  <span className="text-sm text-white/60">{row.metric}</span>
                  <span className="text-sm text-alert/80 font-medium">{row.without}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, x: 30 }}
            animate={reducedMotion ? undefined : (isInView ? { opacity: 1, x: 0 } : {})}
            transition={reducedMotion ? undefined : { duration: 0.5, delay: 0.2 }}
            className="glass rounded-xl overflow-hidden"
          >
            <div className="px-6 py-4 bg-success/10 border-b border-success/20">
              <h3 className="text-lg font-semibold text-success flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                With TriageDesk
              </h3>
            </div>
            <div className="p-6 space-y-5">
              {PAIN_VS_GAIN.map((row) => (
                <div key={row.metric} className="flex justify-between items-center">
                  <span className="text-sm text-white/60">{row.metric}</span>
                  <span className="text-sm text-success font-semibold">
                    {row.metric === "Resolution Time" && (
                      <CountUp value={row.with} />
                    )}
                    {row.metric === "Cost per Ticket" && (
                      <CountUp value={row.with} />
                    )}
                    {row.metric === "Fraud Rate" && (
                      <CountUp value={row.with} />
                    )}
                    {row.metric === "Availability" && (
                      <span>{row.with}</span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
