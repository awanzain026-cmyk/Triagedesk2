"use client"

import { motion, useReducedMotion } from "framer-motion"
import { GlassCard } from "@/components/shared/GlassCard"
import { kpiCards } from "@/lib/mockData"

function Sparkline({ data, color }: { data: { value: number }[]; color: string }) {
  const max = Math.max(...data.map((d) => d.value))
  const min = Math.min(...data.map((d) => d.value))
  const range = max - min || 1
  const dataLen = Math.max(data.length - 1, 1)
  const width = 80
  const height = 28
  const points = data.map((d, i) => {
    const x = (i / dataLen) * width
    const y = height - ((d.value - min) / range) * height
    return `${x},${y}`
  })

  return (
    <svg width={width} height={height} className="flex-shrink-0">
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function KPICards() {
  const reducedMotion = useReducedMotion()

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {kpiCards.map((kpi, i) => (
        <motion.div
          key={kpi.label}
          initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
          animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          transition={reducedMotion ? undefined : { duration: 0.3, delay: i * 0.05 }}
        >
          <GlassCard hover>
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="text-2xl font-bold">{kpi.value}</div>
                <div className="text-xs text-white/40 mt-0.5">{kpi.label}</div>
              </div>
              <Sparkline
                data={kpi.sparklineData}
                color={kpi.trend >= 0 ? "#00FF94" : "#FF4757"}
              />
            </div>
            <div
              className={`text-xs font-medium ${
                kpi.trend >= 0 ? "text-success" : "text-alert"
              }`}
            >
              {kpi.change}
            </div>
          </GlassCard>
        </motion.div>
      ))}
    </div>
  )
}
