export const SITE = {
  name: "TriageDesk",
  tagline: "Multi-Agent AI Customer Support",
  url: "https://triagedesk.thetrillioniar.me",
  copyright: `© ${new Date().getFullYear()} TriageDesk. Multi-Agent Customer Support System.`,
} as const

export const NAV_LINKS = [
  { label: "Features", href: "/#features" },
  { label: "Agents", href: "/#agents" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "Pricing", href: "/#pricing" },
] as const

export const SOCIAL_LINKS = [
  { label: "GitHub", href: "https://github.com/TriageDesk", icon: "github" as const },
  { label: "LinkedIn", href: "https://linkedin.com/company/triagedesk", icon: "linkedin" as const },
  { label: "Twitter", href: "https://twitter.com/triagedesk", icon: "twitter" as const },
] as const

export const AGENTS = [
  {
    id: "triage",
    name: "Triage Orchestrator",
    color: "#6C63FF",
    icon: "GitBranch" as const,
    description:
      "Entry point. Classifies every inbound message and routes to the right specialist in milliseconds.",
    tools: ["Intent Classification", "Sentiment Routing", "Handoff Engine"],
    status: "active" as const,
  },
  {
    id: "policy",
    name: "Policy Agent",
    color: "#FFB800",
    icon: "Shield" as const,
    description:
      "Validates return eligibility against 30-day windows, exclusion lists, and fraud signals before approving any action.",
    tools: ["Return Policy Validator", "Fraud Signal Check", "Customer Profile"],
    status: "active" as const,
  },
  {
    id: "resolution",
    name: "Resolution Agent",
    color: "#00FF94",
    icon: "Zap" as const,
    description:
      "Executes approved resolutions: issues refunds, generates prepaid shipping labels, initiates replacements.",
    tools: ["Process Refund", "Create Return Label", "Replacement Order"],
    status: "active" as const,
  },
  {
    id: "communication",
    name: "Communication Agent",
    color: "#00D4FF",
    icon: "MessageSquare" as const,
    description:
      "Drafts and sends customer-facing messages with brand voice guardrails across email, SMS, and chat.",
    tools: ["SendGrid Email", "Twilio SMS", "Brand Voice Guard"],
    status: "active" as const,
  },
  {
    id: "escalation",
    name: "Escalation Agent",
    color: "#FF4757",
    icon: "AlertTriangle" as const,
    description:
      "Detects high-value orders, legal threats, and repeat fraud — routes to human queue with full case context.",
    tools: ["Zendesk Ticket", "Context Bundle", "Human Queue"],
    status: "idle" as const,
  },
  {
    id: "sentiment",
    name: "Sentiment Monitor",
    color: "#A855F7",
    icon: "Activity" as const,
    description:
      "Passive guardrail. When CSAT risk > 0.8, overrides routing to Escalation Agent immediately.",
    tools: ["CSAT Risk Scoring", "Emotional Distress Flag", "Override Routing"],
    status: "active" as const,
  },
] as const

export const INTEGRATIONS = [
  { name: "Stripe", icon: "CreditCard" as const, purpose: "Payments" },
  { name: "FedEx/UPS", icon: "Truck" as const, purpose: "Shipping" },
  { name: "SendGrid", icon: "Mail" as const, purpose: "Email" },
  { name: "Twilio", icon: "Phone" as const, purpose: "SMS" },
  { name: "Zendesk", icon: "Headphones" as const, purpose: "Tickets" },
  { name: "OpenAI", icon: "Brain" as const, purpose: "AI" },
  { name: "Redis", icon: "Database" as const, purpose: "Cache" },
  { name: "Kafka", icon: "Server" as const, purpose: "Stream" },
] as const

export const GUARDRAILS = [
  {
    title: "PII Scrubber",
    description: "Strips credit cards, SSNs, and personal data before any agent processes information.",
    color: "#6C63FF",
    icon: "Shield" as const,
  },
  {
    title: "Sentiment Detector",
    description: "CSAT risk > 0.8 triggers automatic escalation to prevent churn.",
    color: "#A855F7",
    icon: "Activity" as const,
  },
  {
    title: "Brand Voice Checker",
    description: "Rejects customer-facing responses that don't match brand tone guidelines.",
    color: "#00D4FF",
    icon: "MessageSquare" as const,
  },
  {
    title: "Refund Cap",
    description: "No refund exceeding $500 is processed without human manager approval.",
    color: "#FFB800",
    icon: "ShieldAlert" as const,
  },
  {
    title: "Fraud Signal Check",
    description: "Cross-references every return request against the fraud database before approval.",
    color: "#FF4757",
    icon: "AlertTriangle" as const,
  },
] as const

export const PAIN_VS_GAIN = [
  { metric: "Resolution Time", without: "2–5 days", with: "< 30 seconds" },
  { metric: "Cost per Ticket", without: "$15–$40", with: "$0.08–$0.30" },
  { metric: "Fraud Rate", without: "10–15%", with: "< 2%" },
  { metric: "Availability", without: "Business hours", with: "24/7 Always-On" },
] as const

export const STATS = [
  { label: "First Response", value: "< 3s" },
  { label: "Resolution Rate", value: "82%" },
  { label: "Fraud Detection", value: "96%" },
  { label: "CSAT", value: "4.7/5.0" },
] as const

export const DASHBOARD_NAV = [
  { label: "Overview", href: "/dashboard", icon: "LayoutDashboard" as const },
  { label: "Conversations", href: "/dashboard/conversations", icon: "MessageCircle" as const },
  { label: "Agents", href: "/dashboard/agents", icon: "Bot" as const },
  { label: "Products", href: "/dashboard/products", icon: "Package" as const },
  { label: "Analytics", href: "/dashboard/analytics", icon: "BarChart3" as const },
  { label: "Test Suite", href: "/testing", icon: "FlaskConical" as const },
  { label: "Settings", href: "/dashboard/settings", icon: "Settings" as const },
] as const
