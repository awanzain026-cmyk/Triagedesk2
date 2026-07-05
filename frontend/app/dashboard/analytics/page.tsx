"use client"

import { useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { GlassCard } from "@/components/shared/GlassCard"
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts"
import { TrendingUp, DollarSign, Shield, Activity } from "lucide-react"

const resolutionData = [
  { name: "Auto-Resolved", value: 78, color: "#00FF94" },
  { name: "Escalated", value: 15, color: "#FF4757" },
  { name: "Pending", value: 7, color: "#FFB800" },
]

const categoryData = [
  { category: "Electronics", resolved: 120, escalated: 25 },
  { category: "Clothing", resolved: 200, escalated: 15 },
  { category: "Home", resolved: 85, escalated: 10 },
  { category: "Sports", resolved: 55, escalated: 8 },
  { category: "Beauty", resolved: 70, escalated: 6 },
  { category: "Food", resolved: 30, escalated: 2 },
  { category: "Software", resolved: 45, escalated: 5 },
]

const agentPerformance = [
  { name: "Sentiment Monitor", processed: 1250, avgTime: 420, successRate: 99, commonOutput: "Score: 0.15 - Low distress" },
  { name: "Triage Orchestrator", processed: 1250, avgTime: 380, successRate: 98, commonOutput: "Intent: return_request - High confidence" },
  { name: "Policy Agent", processed: 1100, avgTime: 450, successRate: 96, commonOutput: "Eligible: true - Within return window" },
  { name: "Resolution Agent", processed: 1050, avgTime: 410, successRate: 95, commonOutput: "Action: return_label_created" },
  { name: "Communication Agent", processed: 1050, avgTime: 520, successRate: 99, commonOutput: "Tone: empathetic - Professional" },
  { name: "Escalation Agent", processed: 200, avgTime: 460, successRate: 100, commonOutput: "Priority: high - Urgent attention" },
]

const responseTimeData = [
  { day: "Mon", sentiment: 400, triage: 350, policy: 420, resolution: 390, comm: 500, escalation: 450 },
  { day: "Tue", sentiment: 420, triage: 370, policy: 440, resolution: 400, comm: 510, escalation: 460 },
  { day: "Wed", sentiment: 380, triage: 340, policy: 410, resolution: 380, comm: 490, escalation: 440 },
  { day: "Thu", sentiment: 440, triage: 390, policy: 460, resolution: 420, comm: 530, escalation: 470 },
  { day: "Fri", sentiment: 410, triage: 360, policy: 430, resolution: 395, comm: 505, escalation: 455 },
  { day: "Sat", sentiment: 390, triage: 345, policy: 415, resolution: 385, comm: 495, escalation: 445 },
  { day: "Sun", sentiment: 370, triage: 330, policy: 400, resolution: 370, comm: 480, escalation: 430 },
]

const guardrailStats = [
  { name: "PII Stripped", value: 45, color: "#6C63FF" },
  { name: "Sentiment Flags", value: 32, color: "#FF4757" },
  { name: "Refund Caps", value: 28, color: "#FFB800" },
  { name: "Fraud Signals", value: 18, color: "#A855F7" },
  { name: "Brand Voice", value: 12, color: "#00D4FF" },
]

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="glass-2 rounded-lg px-3 py-2 text-xs">
        <div className="text-white/70 mb-1">{label}</div>
        {payload.map((p: any) => (
          <div key={p.name} className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
            <span className="text-white/50">{p.name}:</span>
            <span className="text-white font-medium">{p.value}</span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

export default function AnalyticsPage() {
  const [monthlyTickets, setMonthlyTickets] = useState(1000)
  const reducedMotion = useReducedMotion()

  const traditionalCost = monthlyTickets * 25
  const triageDeskCost = monthlyTickets * 0.15
  const monthlySavings = traditionalCost - triageDeskCost
  const annualSavings = monthlySavings * 12

  return (
    <div className="min-h-screen bg-dark p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
          animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-2xl font-bold mb-1">Analytics</h1>
          <p className="text-white/50 text-sm">Agent performance, resolution metrics, and cost savings</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <GlassCard>
            <h3 className="text-sm font-semibold mb-4">Resolution Breakdown</h3>
            <div className="flex items-center justify-center h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={resolutionData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {resolutionData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <GlassCard>
            <h3 className="text-sm font-semibold mb-4">Resolutions by Category</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="category" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }} />
                  <YAxis tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="resolved" name="Resolved" fill="#00FF94" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="escalated" name="Escalated" fill="#FF4757" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>

        <GlassCard className="mb-6">
          <h3 className="text-sm font-semibold mb-4">Agent Performance</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-white/30 uppercase tracking-wider border-b border-white/5">
                  <th className="text-left pb-3 font-medium">Agent</th>
                  <th className="text-right pb-3 font-medium">Tickets</th>
                  <th className="text-right pb-3 font-medium">Avg Time</th>
                  <th className="text-right pb-3 font-medium">Success Rate</th>
                  <th className="text-left pb-3 font-medium">Most Common Output</th>
                </tr>
              </thead>
              <tbody>
                {agentPerformance.map((agent, i) => (
                  <motion.tr
                    key={agent.name}
                    initial={reducedMotion ? undefined : { opacity: 0, y: 10 }}
                    animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                    transition={reducedMotion ? undefined : { delay: i * 0.05 }}
                    className="border-b border-white/5 last:border-0"
                  >
                    <td className="py-3 text-sm font-medium">{agent.name}</td>
                    <td className="py-3 text-right text-white/50">{agent.processed.toLocaleString()}</td>
                    <td className="py-3 text-right text-white/50 font-mono">{agent.avgTime}ms</td>
                    <td className="py-3 text-right">
                      <span className={`px-2 py-0.5 text-[10px] font-medium rounded-full ${
                        agent.successRate >= 99 ? "bg-success/10 text-success" : "bg-primary/10 text-primary"
                      }`}>
                        {agent.successRate}%
                      </span>
                    </td>
                    <td className="py-3 text-white/50 text-xs font-mono">{agent.commonOutput}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <GlassCard>
            <h3 className="text-sm font-semibold mb-4">Response Times (Last 7 Days)</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={responseTimeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }} />
                  <YAxis tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="sentiment" name="Sentiment" stroke="#A855F7" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="triage" name="Triage" stroke="#6C63FF" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="policy" name="Policy" stroke="#FFB800" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="resolution" name="Resolution" stroke="#00FF94" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="comm" name="Communication" stroke="#00D4FF" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="escalation" name="Escalation" stroke="#FF4757" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <GlassCard>
            <h3 className="text-sm font-semibold mb-4">Guardrail Events (This Week)</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={guardrailStats} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis type="number" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }} width={100} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {guardrailStats.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>

        <GlassCard>
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-success" />
            Cost Savings Calculator
          </h3>
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-white/50">Tickets per month</span>
                <span className="text-sm font-medium">{monthlyTickets.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="100"
                max="100000"
                step="100"
                value={monthlyTickets}
                onChange={(e) => setMonthlyTickets(parseInt(e.target.value))}
                className="w-full h-2 rounded-full appearance-none bg-white/10 cursor-pointer"
                style={{ accentColor: "#6C63FF" }}
              />
              <div className="flex justify-between text-[10px] text-white/30 mt-1">
                <span>100</span>
                <span>100,000</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-alert/10 border border-alert/20">
                <div className="text-xs text-white/50 mb-1">Traditional Support</div>
                <div className="text-lg font-bold text-alert">${traditionalCost.toLocaleString()}</div>
                <div className="text-[10px] text-white/30">$15-40 per ticket</div>
              </div>
              <div className="p-4 rounded-lg bg-success/10 border border-success/20">
                <div className="text-xs text-white/50 mb-1">TriageDesk</div>
                <div className="text-lg font-bold text-success">${triageDeskCost.toLocaleString()}</div>
                <div className="text-[10px] text-white/30">$0.08-0.30 per ticket</div>
              </div>
              <div className="p-4 rounded-lg bg-primary/20 border border-primary/40">
                <div className="text-xs text-white/50 mb-1">You Save Monthly</div>
                <motion.div
                  key={monthlySavings}
                  initial={{ scale: 1.5 }}
                  animate={{ scale: 1 }}
                  className="text-2xl font-bold text-primary"
                >
                  ${monthlySavings.toLocaleString()}
                </motion.div>
                <div className="text-[10px] text-white/30">${annualSavings.toLocaleString()} / year</div>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-gradient-to-r from-primary/20 to-success/20 border border-primary/30 text-center">
              <TrendingUp className="w-8 h-8 text-success mx-auto mb-2" />
              <div className="text-3xl font-bold text-success mb-1">
                ${annualSavings.toLocaleString()}
              </div>
              <div className="text-sm text-white/60">Annual savings with TriageDesk</div>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}