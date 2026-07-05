"use client"

import { GlassCard } from "@/components/shared/GlassCard"
import { agentStatusData, guardrailActivity } from "@/lib/mockData"
import { Shield, AlertTriangle, MessageSquare, DollarSign } from "lucide-react"

const guardrailIcons = [Shield, AlertTriangle, MessageSquare, DollarSign]

export function AgentStatusPanel() {
  return (
    <div className="w-full lg:w-[340px] flex-shrink-0 space-y-4">
      <GlassCard>
        <h3 className="text-sm font-semibold mb-4">Agent Status</h3>
        <div className="space-y-3">
          {agentStatusData.map((agent) => {
            const statusColor =
              agent.load < 40
                ? "#00FF94"
                : agent.load < 70
                ? "#FFB800"
                : "#FF4757"
            const statusLabel =
              agent.load < 40 ? "Active" : agent.load < 70 ? "Busy" : "Idle"

            return (
              <div key={agent.name} className="flex items-center gap-3">
                <span
                  className="relative flex h-2 w-2 flex-shrink-0"
                  title={statusLabel}
                >
                  <span
                    className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75`}
                    style={{ backgroundColor: statusColor }}
                  />
                  <span
                    className="relative inline-flex rounded-full h-2 w-2"
                    style={{ backgroundColor: statusColor }}
                  />
                </span>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium truncate">
                      {agent.name}
                    </span>
                    <span className="text-[10px] font-mono text-white/30">
                      {agent.tickets}
                    </span>
                  </div>
                  <div className="mt-1 h-1 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${agent.load}%`,
                        backgroundColor: agent.color,
                      }}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </GlassCard>

      <GlassCard>
        <h3 className="text-sm font-semibold mb-4">Guardrail Activity</h3>
        <div className="space-y-2.5">
          {guardrailActivity.map((activity, i) => (
            <div key={i} className="flex items-start gap-2.5 text-xs">
              <div className="p-1 rounded bg-alert/10 flex-shrink-0">
                <Shield className="w-3 h-3 text-alert" />
              </div>
              <div className="min-w-0">
                <div className="font-medium text-white/70">
                  {activity.action}
                </div>
                <div className="text-white/30 mt-0.5">{activity.detail}</div>
                <div className="text-white/20 text-[10px] mt-0.5">
                  {activity.time}
                </div>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  )
}
