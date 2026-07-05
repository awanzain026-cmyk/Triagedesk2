"use client"

import { motion, useReducedMotion } from "framer-motion"
import {
  GitBranch,
  Shield,
  Zap,
  MessageSquare,
  AlertTriangle,
  Activity,
  type LucideIcon,
} from "lucide-react"
import { AGENTS } from "@/lib/constants"

const iconMap: Record<string, LucideIcon> = {
  GitBranch,
  Shield,
  Zap,
  MessageSquare,
  AlertTriangle,
  Activity,
}

function AgentCard({
  agent,
  index,
}: {
  agent: (typeof AGENTS)[number]
  index: number
}) {
  const Icon = iconMap[agent.icon]
  const reducedMotion = useReducedMotion()

  return (
    <motion.div
      initial={reducedMotion ? undefined : { opacity: 0, y: 30 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={reducedMotion ? undefined : { once: true }}
      transition={reducedMotion ? undefined : { duration: 0.4, delay: index * 0.1 }}
      className="group glass rounded-xl p-6 hover:scale-[1.02] transition-all duration-200 cursor-default"
      style={
        {
          "--glow-color": `${agent.color}25`,
        } as React.CSSProperties
      }
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = `0 0 30px ${agent.color}25`
        e.currentTarget.style.borderColor = `${agent.color}40`
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = ""
        e.currentTarget.style.borderColor = ""
      }}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="p-2.5 rounded-lg"
          style={{ backgroundColor: `${agent.color}15` }}
        >
          <Icon className="w-5 h-5" style={{ color: agent.color }} />
        </div>
        <span
          className="relative flex h-3 w-3"
          title={agent.status === "active" ? "Active" : "Idle"}
        >
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              agent.status === "active" ? "bg-success" : "bg-white/30"
            }`}
          />
          <span
            className={`relative inline-flex rounded-full h-3 w-3 ${
              agent.status === "active" ? "bg-success" : "bg-white/30"
            }`}
          />
        </span>
      </div>

      <h3 className="text-base font-semibold mb-1.5">{agent.name}</h3>
      <p className="text-sm text-white/50 leading-relaxed mb-4">
        {agent.description}
      </p>

      <div className="flex flex-wrap gap-1.5">
        {agent.tools.map((tool) => (
          <span
            key={tool}
            className="px-2 py-0.5 text-[10px] font-medium rounded-full"
            style={{
              backgroundColor: `${agent.color}15`,
              color: agent.color,
              border: `1px solid ${agent.color}25`,
            }}
          >
            {tool}
          </span>
        ))}
      </div>
    </motion.div>
  )
}

export function AgentCards() {
  const reducedMotion = useReducedMotion()

  return (
    <section id="agents" className="py-16 md:py-24">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
          whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={reducedMotion ? undefined : { once: true }}
          transition={reducedMotion ? undefined : { duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Meet Your{" "}
            <span className="text-gradient">AI Support Team</span>
          </h2>
          <p className="text-white/50 max-w-2xl mx-auto">
            Six specialized agents working in parallel to resolve every ticket
            with precision and speed.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {AGENTS.map((agent, index) => (
            <AgentCard key={agent.id} agent={agent} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}
