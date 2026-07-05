"use client"

import { motion, useReducedMotion } from "framer-motion"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts"
import {
  Clock,
  Percent,
  Shield,
  Star,
} from "lucide-react"
import { weeklyResolvedData, costPerTicketData } from "@/lib/mockData"
import { STATS } from "@/lib/constants"

const statIcons = [Clock, Percent, Shield, Star]

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass rounded-lg px-3 py-2 text-xs shadow-lg">
        <p className="text-white/60 mb-1">{label}</p>
        {payload.map((entry: any, i: number) => (
          <p key={i} style={{ color: entry.color }} className="font-medium">
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    )
  }
  return null
}

const CostTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass rounded-lg px-3 py-2 text-xs shadow-lg">
        <p className="text-white/60 mb-1">{label}</p>
        <p className="text-primary font-medium">${payload[0].value.toFixed(2)}</p>
      </div>
    )
  }
  return null
}

function CostBarShape(props: any) {
  const { x, y, width, height, payload } = props
  const fill = payload.cost < 1 ? "#00FF94" : payload.cost < 10 ? "#6C63FF" : "#FF4757"
  return (
    <rect x={x} y={y} width={width} height={height} fill={fill} rx={4} ry={4} />
  )
}

export function KPIDashboard() {
  const reducedMotion = useReducedMotion()
  return (
    <section className="py-16 md:py-24">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
                transition={reducedMotion ? undefined : { duration: 0.5 }}
                className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Real-Time{" "}
            <span className="text-gradient">Performance Metrics</span>
          </h2>
          <p className="text-white/50 max-w-2xl mx-auto">
            Monitor every agent&apos;s performance with live analytics.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {STATS.map((stat, i) => {
            const Icon = statIcons[i]
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={reducedMotion ? undefined : { duration: 0.3, delay: i * 0.08 }}
                className="glass rounded-xl p-5 text-center"
              >
                <Icon className="w-5 h-5 text-primary mx-auto mb-2" />
                <div className="text-2xl md:text-3xl font-bold text-gradient mb-1">
                  {stat.value}
                </div>
                <div className="text-xs text-white/40">{stat.label}</div>
              </motion.div>
            )
          })}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={reducedMotion ? undefined : { duration: 0.4, delay: 0.1 }}
            className="glass rounded-xl p-6"
          >
            <h3 className="text-sm font-semibold text-white/60 mb-4">
              Tickets Resolved This Week
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyResolvedData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis
                    dataKey="day"
                    stroke="rgba(255,255,255,0.2)"
                    tick={{ fontSize: 11, fill: "rgba(255,255,255,0.4)" }}
                  />
                  <YAxis
                    stroke="rgba(255,255,255,0.2)"
                    tick={{ fontSize: 11, fill: "rgba(255,255,255,0.4)" }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="Automated"
                    stroke="#6C63FF"
                    strokeWidth={2}
                    dot={{ fill: "#6C63FF", r: 3 }}
                    activeDot={{ r: 5, fill: "#6C63FF" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="Escalated"
                    stroke="#00D4FF"
                    strokeWidth={2}
                    dot={{ fill: "#00D4FF", r: 3 }}
                    activeDot={{ r: 5, fill: "#00D4FF" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={reducedMotion ? undefined : { duration: 0.4, delay: 0.2 }}
            className="glass rounded-xl p-6"
          >
            <h3 className="text-sm font-semibold text-white/60 mb-4">
              Cost per Ticket Trend
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={costPerTicketData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis
                    dataKey="month"
                    stroke="rgba(255,255,255,0.2)"
                    tick={{ fontSize: 11, fill: "rgba(255,255,255,0.4)" }}
                  />
                  <YAxis
                    stroke="rgba(255,255,255,0.2)"
                    tick={{ fontSize: 11, fill: "rgba(255,255,255,0.4)" }}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip content={<CostTooltip />} />
                  <Bar
                    dataKey="cost"
                    shape={<CostBarShape />}
                  >
                    {costPerTicketData.map((entry, index) => (
                      <Cell
                        key={index}
                        fill={entry.cost < 1 ? "#00FF94" : entry.cost < 10 ? "#6C63FF" : "#FF4757"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
