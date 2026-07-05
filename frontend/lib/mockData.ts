export interface Conversation {
  id: string
  customerName: string
  type: "Return Request" | "Order Status" | "Billing Dispute" | "General"
  currentAgent: string
  agentColor: string
  status: "Active" | "Resolved" | "Escalated"
  timeElapsed: string
  handoffChain: { agent: string; timestamp: string }[]
}

export interface Product {
  name: string
  returnWindow: string
  category: string
  returnEligible: boolean
}

export interface KpiData {
  label: string
  value: string
  trend: number
  change: string
  sparklineData: { value: number }[]
}

export const conversations: Conversation[] = [
  {
    id: "CONV-2847",
    customerName: "Customer #2847",
    type: "Return Request",
    currentAgent: "Policy Agent",
    agentColor: "#FFB800",
    status: "Active",
    timeElapsed: "2m 14s",
    handoffChain: [
      { agent: "Triage Orchestrator", timestamp: "0.1s" },
      { agent: "Policy Agent", timestamp: "0.4s" },
    ],
  },
  {
    id: "CONV-2846",
    customerName: "Customer #2846",
    type: "Order Status",
    currentAgent: "Communication Agent",
    agentColor: "#00D4FF",
    status: "Active",
    timeElapsed: "4m 32s",
    handoffChain: [
      { agent: "Triage Orchestrator", timestamp: "0.1s" },
      { agent: "Communication Agent", timestamp: "1.2s" },
    ],
  },
  {
    id: "CONV-2845",
    customerName: "Customer #2845",
    type: "Billing Dispute",
    currentAgent: "Escalation Agent",
    agentColor: "#FF4757",
    status: "Escalated",
    timeElapsed: "12m 08s",
    handoffChain: [
      { agent: "Triage Orchestrator", timestamp: "0.1s" },
      { agent: "Sentiment Monitor", timestamp: "1.3s" },
      { agent: "Escalation Agent", timestamp: "2.0s" },
    ],
  },
  {
    id: "CONV-2844",
    customerName: "Customer #2844",
    type: "Return Request",
    currentAgent: "Resolution Agent",
    agentColor: "#00FF94",
    status: "Resolved",
    timeElapsed: "8m 45s",
    handoffChain: [
      { agent: "Triage Orchestrator", timestamp: "0.1s" },
      { agent: "Policy Agent", timestamp: "0.5s" },
      { agent: "Resolution Agent", timestamp: "1.8s" },
      { agent: "Communication Agent", timestamp: "2.1s" },
    ],
  },
  {
    id: "CONV-2843",
    customerName: "Customer #2843",
    type: "General",
    currentAgent: "Communication Agent",
    agentColor: "#00D4FF",
    status: "Resolved",
    timeElapsed: "3m 22s",
    handoffChain: [
      { agent: "Triage Orchestrator", timestamp: "0.1s" },
      { agent: "Communication Agent", timestamp: "0.8s" },
    ],
  },
  {
    id: "CONV-2842",
    customerName: "Customer #2842",
    type: "Return Request",
    currentAgent: "Policy Agent",
    agentColor: "#FFB800",
    status: "Active",
    timeElapsed: "1m 05s",
    handoffChain: [
      { agent: "Triage Orchestrator", timestamp: "0.1s" },
      { agent: "Policy Agent", timestamp: "0.3s" },
    ],
  },
  {
    id: "CONV-2841",
    customerName: "Customer #2841",
    type: "Billing Dispute",
    currentAgent: "Escalation Agent",
    agentColor: "#FF4757",
    status: "Escalated",
    timeElapsed: "25m 30s",
    handoffChain: [
      { agent: "Triage Orchestrator", timestamp: "0.1s" },
      { agent: "Sentiment Monitor", timestamp: "0.9s" },
      { agent: "Escalation Agent", timestamp: "1.5s" },
    ],
  },
  {
    id: "CONV-2840",
    customerName: "Customer #2840",
    type: "Order Status",
    currentAgent: "Communication Agent",
    agentColor: "#00D4FF",
    status: "Resolved",
    timeElapsed: "6m 14s",
    handoffChain: [
      { agent: "Triage Orchestrator", timestamp: "0.1s" },
      { agent: "Communication Agent", timestamp: "0.7s" },
    ],
  },
]

export const agentStatusData = [
  { name: "Triage Orchestrator", color: "#6C63FF", tickets: 142, avgTime: "0.3s", load: 45 },
  { name: "Policy Agent", color: "#FFB800", tickets: 98, avgTime: "1.2s", load: 60 },
  { name: "Resolution Agent", color: "#00FF94", tickets: 76, avgTime: "2.8s", load: 70 },
  { name: "Communication Agent", color: "#00D4FF", tickets: 115, avgTime: "1.5s", load: 55 },
  { name: "Escalation Agent", color: "#FF4757", tickets: 23, avgTime: "15.0s", load: 20 },
  { name: "Sentiment Monitor", color: "#A855F7", tickets: 210, avgTime: "0.1s", load: 35 },
]

export const guardrailActivity = [
  { action: "PII Stripped", detail: "Credit card number removed", time: "2m ago" },
  { action: "Sentiment Flag", detail: "CSAT risk 0.85 — escalated", time: "8m ago" },
  { action: "Refund Cap Hit", detail: "$520 refund requires approval", time: "14m ago" },
  { action: "Fraud Signal", detail: "Return from flagged IP blocked", time: "23m ago" },
  { action: "Brand Voice", detail: "Response tone corrected", time: "31m ago" },
]

export const kpiCards: KpiData[] = [
  {
    label: "Active Conversations",
    value: "24",
    trend: 12,
    change: "↑12% from yesterday",
    sparklineData: [
      { value: 18 }, { value: 22 }, { value: 20 }, { value: 25 },
      { value: 23 }, { value: 27 }, { value: 24 },
    ],
  },
  {
    label: "Resolved Today",
    value: "187",
    trend: 8,
    change: "↑8%",
    sparklineData: [
      { value: 150 }, { value: 165 }, { value: 172 }, { value: 180 },
      { value: 178 }, { value: 185 }, { value: 187 },
    ],
  },
  {
    label: "Avg Resolution Time",
    value: "18.4s",
    trend: -22,
    change: "↓22%",
    sparklineData: [
      { value: 32 }, { value: 28 }, { value: 25 }, { value: 22 },
      { value: 20 }, { value: 19 }, { value: 18 },
    ],
  },
  {
    label: "CSAT Score",
    value: "4.8",
    trend: 0.1,
    change: "↑0.1",
    sparklineData: [
      { value: 4.2 }, { value: 4.4 }, { value: 4.5 }, { value: 4.6 },
      { value: 4.7 }, { value: 4.7 }, { value: 4.8 },
    ],
  },
]

export const weeklyResolvedData = [
  { day: "Mon", Automated: 145, Escalated: 32 },
  { day: "Tue", Automated: 168, Escalated: 28 },
  { day: "Wed", Automated: 192, Escalated: 35 },
  { day: "Thu", Automated: 178, Escalated: 30 },
  { day: "Fri", Automated: 210, Escalated: 25 },
  { day: "Sat", Automated: 156, Escalated: 18 },
  { day: "Sun", Automated: 134, Escalated: 15 },
]

export const costPerTicketData = [
  { month: "Jan", cost: 28 },
  { month: "Feb", cost: 22 },
  { month: "Mar", cost: 15 },
  { month: "Apr", cost: 8 },
  { month: "May", cost: 2.5 },
  { month: "Jun", cost: 0.18 },
]

export const conversationsHourly = [
  { hour: "00:00", conversations: 12 },
  { hour: "04:00", conversations: 8 },
  { hour: "08:00", conversations: 42 },
  { hour: "12:00", conversations: 78 },
  { hour: "14:00", conversations: 92 },
  { hour: "16:00", conversations: 85 },
  { hour: "18:00", conversations: 64 },
  { hour: "20:00", conversations: 45 },
  { hour: "22:00", conversations: 28 },
]

export const resolutionBreakdown = [
  { name: "Fully Automated", value: 68, color: "#00FF94" },
  { name: "Escalated", value: 18, color: "#FF4757" },
  { name: "Pending", value: 14, color: "#FFB800" },
]

export const products: Product[] = [
  { name: "Wireless Headphones Pro", returnWindow: "30 days", category: "Electronics", returnEligible: true },
  { name: "Premium Yoga Mat", returnWindow: "60 days", category: "Fitness", returnEligible: true },
  { name: "Organic Skincare Set", returnWindow: "14 days", category: "Beauty", returnEligible: false },
  { name: "Stainless Steel Water Bottle", returnWindow: "30 days", category: "Home", returnEligible: true },
  { name: "Smart LED Desk Lamp", returnWindow: "30 days", category: "Electronics", returnEligible: true },
]
