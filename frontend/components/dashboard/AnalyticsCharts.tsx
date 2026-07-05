"use client"

import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts"
import { GlassCard } from "@/components/shared/GlassCard"
import { conversationsHourly, resolutionBreakdown } from "@/lib/mockData"

const AreaTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass rounded-lg px-3 py-2 text-xs shadow-lg">
        <p className="text-white/60 mb-1">{label}</p>
        <p className="text-primary font-medium">{payload[0].value} conversations</p>
      </div>
    )
  }
  return null
}

const PieTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass rounded-lg px-3 py-2 text-xs shadow-lg">
        <p className="text-white" style={{ color: payload[0].payload.color }}>
          {payload[0].name}: {payload[0].value}%
        </p>
      </div>
    )
  }
  return null
}

export function AnalyticsCharts() {
  return (
    <div className="grid md:grid-cols-2 gap-4 mb-6">
      <GlassCard>
        <h3 className="text-sm font-semibold text-white/60 mb-4">
          Conversations Last 24h
        </h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={conversationsHourly}>
              <defs>
                <linearGradient id="convGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6C63FF" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#6C63FF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="hour"
                stroke="rgba(255,255,255,0.2)"
                tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }}
              />
              <YAxis
                stroke="rgba(255,255,255,0.2)"
                tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }}
              />
              <Tooltip content={<AreaTooltip />} />
              <Area
                type="monotone"
                dataKey="conversations"
                stroke="#6C63FF"
                strokeWidth={2}
                fill="url(#convGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      <GlassCard>
        <h3 className="text-sm font-semibold text-white/60 mb-4">
          Resolution Breakdown
        </h3>
        <div className="h-48 flex items-center justify-center relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={resolutionBreakdown}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                paddingAngle={4}
                dataKey="value"
              >
                {resolutionBreakdown.map((entry, i) => (
                  <Cell key={i} fill={entry.color} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip content={<PieTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute flex flex-col items-center pointer-events-none">
            <span className="text-2xl font-bold">100%</span>
            <span className="text-[10px] text-white/40">Total</span>
          </div>
        </div>
        <div className="flex justify-center gap-4 mt-2">
          {resolutionBreakdown.map((entry) => (
            <div key={entry.name} className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-[10px] text-white/40">{entry.name}</span>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  )
}
