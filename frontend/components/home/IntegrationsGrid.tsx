"use client"

import { motion, useReducedMotion } from "framer-motion"
import {
  CreditCard,
  Truck,
  Mail,
  Phone,
  Headphones,
  Brain,
  Database,
  Server,
  type LucideIcon,
} from "lucide-react"
import { INTEGRATIONS } from "@/lib/constants"

const iconMap: Record<string, LucideIcon> = {
  CreditCard,
  Truck,
  Mail,
  Phone,
  Headphones,
  Brain,
  Database,
  Server,
}

export function IntegrationsGrid() {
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
            Connects to Your{" "}
            <span className="text-gradient">Entire Stack</span>
          </h2>
          <p className="text-white/50 max-w-2xl mx-auto">
            TriageDesk integrates with all the tools you already use.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
          {INTEGRATIONS.map((integration, i) => {
            const Icon = iconMap[integration.icon]
            return (
              <motion.div
                key={integration.name}
                initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
                whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={reducedMotion ? undefined : { once: true }}
                transition={reducedMotion ? undefined : { duration: 0.3, delay: i * 0.05 }}
                className="glass rounded-xl p-5 text-center hover:scale-[1.05] transition-all duration-200 cursor-default"
              >
                <Icon className="w-6 h-6 text-primary mx-auto mb-3" />
                <h4 className="text-sm font-medium mb-1">{integration.name}</h4>
                <span className="text-[10px] text-white/40 uppercase tracking-wider">
                  {integration.purpose}
                </span>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
