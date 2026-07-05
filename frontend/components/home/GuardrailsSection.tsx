"use client"

import { motion, useReducedMotion } from "framer-motion"
import { Shield, Activity, MessageSquare, ShieldAlert, AlertTriangle, type LucideIcon } from "lucide-react"
import { GUARDRAILS } from "@/lib/constants"

const iconMap: Record<string, LucideIcon> = {
  Shield,
  Activity,
  MessageSquare,
  ShieldAlert,
  AlertTriangle,
}

export function GuardrailsSection() {
  const reducedMotion = useReducedMotion()

  return (
    <section className="py-16 md:py-24">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
          whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={reducedMotion ? undefined : { once: true }}
          transition={reducedMotion ? undefined : { duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Enterprise-Grade{" "}
            <span className="text-gradient">Safety Built In</span>
          </h2>
          <p className="text-white/50 max-w-2xl mx-auto">
            Every interaction passes through multiple safety layers before
            reaching a customer.
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto space-y-3">
          {GUARDRAILS.map((guardrail, i) => {
            const Icon = iconMap[guardrail.icon]
            return (
              <motion.div
                key={guardrail.title}
                initial={reducedMotion ? undefined : { opacity: 0, x: -20 }}
                whileInView={reducedMotion ? undefined : { opacity: 1, x: 0 }}
                viewport={reducedMotion ? undefined : { once: true }}
                transition={reducedMotion ? undefined : { duration: 0.3, delay: i * 0.08 }}
                className="glass rounded-xl p-5 flex items-start gap-4 hover:scale-[1.01] transition-all duration-200 cursor-default"
              >
                <div
                  className="p-2.5 rounded-lg flex-shrink-0"
                  style={{ backgroundColor: `${guardrail.color}15` }}
                >
                  <Icon
                    className="w-5 h-5"
                    style={{ color: guardrail.color }}
                  />
                </div>
                <div>
                  <h4 className="text-sm font-semibold mb-1">{guardrail.title}</h4>
                  <p className="text-sm text-white/50 leading-relaxed">
                    {guardrail.description}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
