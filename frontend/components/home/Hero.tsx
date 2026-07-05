"use client"

import { motion, useReducedMotion } from "framer-motion"
import Link from "next/link"
import { ArrowRight, Play } from "lucide-react"

const stats = [
  { label: "< 30s Resolution", value: "< 30s" },
  { label: "80% Automation", value: "80%" },
  { label: "$0.08/ticket", value: "$0.08" },
  { label: "> 4.5 CSAT", value: "4.5" },
]

function NetworkGraph() {
  const center = { x: 300, y: 200 }
  const nodes = [
    { x: 300, y: 200, label: "Triage", color: "#6C63FF", r: 20 },
    { x: 180, y: 120, label: "Policy", color: "#FFB800", r: 14 },
    { x: 420, y: 120, label: "Resolution", color: "#00FF94", r: 14 },
    { x: 150, y: 260, label: "Comm", color: "#00D4FF", r: 14 },
    { x: 450, y: 260, label: "Escalation", color: "#FF4757", r: 14 },
    { x: 300, y: 80, label: "Sentiment", color: "#A855F7", r: 12 },
  ]

  const connections = [
    [0, 1], [0, 2], [0, 3], [0, 4], [0, 5],
    [5, 1], [5, 4], [1, 2], [2, 3], [3, 4],
  ]

  return (
    <svg
      viewBox="0 0 600 360"
      className="w-full h-full"
      style={{ filter: "drop-shadow(0 0 20px rgba(108,99,255,0.15))" }}
    >
      <defs>
        <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#6C63FF" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#6C63FF" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx={center.x} cy={center.y} r="140" fill="url(#centerGlow)">
        <animate
          attributeName="r"
          values="130;150;130"
          dur="4s"
          repeatCount="indefinite"
        />
      </circle>

      {connections.map(([from, to], i) => (
        <line
          key={i}
          x1={nodes[from].x}
          y1={nodes[from].y}
          x2={nodes[to].x}
          y2={nodes[to].y}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1.5"
          strokeDasharray="6 4"
        >
          <animate
            attributeName="stroke-dashoffset"
            from="0"
            to="-20"
            dur={`${2 + Math.random() * 2}s`}
            repeatCount="indefinite"
          />
        </line>
      ))}

      {nodes.map((node, i) => (
        <g key={i}>
          <circle
            cx={node.x}
            cy={node.y}
            r={node.r}
            fill={`${node.color}25`}
            stroke={node.color}
            strokeWidth="2"
          >
            {i === 0 && (
              <animate
                attributeName="r"
                values={`${node.r};${node.r + 4};${node.r}`}
                dur="3s"
                repeatCount="indefinite"
              />
            )}
          </circle>
          <text
            x={node.x}
            y={node.y + 4}
            textAnchor="middle"
            fill="white"
            fontSize="10"
            fontWeight="600"
            fontFamily="Inter, sans-serif"
          >
            {node.label}
          </text>
        </g>
      ))}

      {[...Array(20)].map((_, i) => (
        <circle
          key={`particle-${i}`}
          cx={Math.random() * 600}
          cy={Math.random() * 360}
          r="1.5"
          fill="rgba(255,255,255,0.3)"
        >
          <animate
            attributeName="cy"
            from={Math.random() * 360}
            to="-10"
            dur={`${8 + Math.random() * 12}s`}
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values="0;0.5;0"
            dur={`${8 + Math.random() * 12}s`}
            repeatCount="indefinite"
          />
        </circle>
      ))}
    </svg>
  )
}

export function Hero() {
  const reducedMotion = useReducedMotion()

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-50" />
      <div className="absolute inset-0">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary/10 rounded-full blur-[120px] animate-aurora" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-accent/10 rounded-full blur-[120px] animate-aurora" style={{ animationDelay: "-5s" }} />
      </div>

      <div className="relative max-w-container mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 md:pt-32 md:pb-24">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, y: 30 }}
            animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
            transition={reducedMotion ? undefined : { duration: 0.6, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium mb-6">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse-glow" />
              AI-Powered Customer Support
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight mb-6">
              Resolve 80% of Support Tickets in{" "}
              <span className="text-gradient">Under 30 Seconds</span>
            </h1>

            <p className="text-lg text-white/50 leading-relaxed max-w-xl mb-8">
              TriageDesk deploys six specialized AI agents that autonomously
              handle returns, billing, tracking, and escalations — 24/7, at{" "}
              <span className="text-white/80 font-medium">$0.08 per ticket</span>.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/dashboard"
                className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-primary text-white font-medium rounded-xl hover:bg-primary-600 transition-all duration-200 glow-indigo"
              >
                Get Started Free
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                href="#demo"
                className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-accent/40 text-accent font-medium rounded-xl hover:bg-accent/10 transition-all duration-200"
              >
                <Play className="w-4 h-4" />
                See Live Demo
              </Link>
            </div>

            <div className="flex flex-wrap gap-4 mt-10">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-center gap-2 px-3 py-2 glass rounded-lg"
                >
                  <span className="text-xs text-white/60">{stat.label}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, scale: 0.95 }}
            animate={reducedMotion ? undefined : { opacity: 1, scale: 1 }}
            transition={reducedMotion ? undefined : { duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="relative"
          >
            <div className="glass rounded-2xl p-4">
              <NetworkGraph />
            </div>
            <div className="absolute -top-4 -right-4 glass rounded-lg px-3 py-2 text-xs text-success">
              <span className="font-semibold text-success">Live</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
