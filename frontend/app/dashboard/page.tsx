"use client"

import { useState, useEffect } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { Sidebar } from "@/components/dashboard/Sidebar"
import { TopBar } from "@/components/dashboard/TopBar"
import { KPICards } from "@/components/dashboard/KPICards"
import { ConversationFeed } from "@/components/dashboard/ConversationFeed"
import { AgentStatusPanel } from "@/components/dashboard/AgentStatusPanel"
import { AnalyticsCharts } from "@/components/dashboard/AnalyticsCharts"
import { ProductTable } from "@/components/dashboard/ProductTable"
import { GuardrailsLog } from "@/components/dashboard/GuardrailsLog"

export default function DashboardPage() {
  const [mobileSidebar, setMobileSidebar] = useState(false)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (mobileSidebar) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [mobileSidebar])

  return (
    <div className="min-h-screen bg-dark flex">
      <div className="hidden lg:block fixed left-0 top-0 z-40 h-screen">
        <Sidebar />
      </div>

      {mobileSidebar && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileSidebar(false)}
          />
          <div className="relative w-60 h-full">
            <Sidebar mobile onClose={() => setMobileSidebar(false)} />
          </div>
        </div>
      )}

      <div className="flex-1 lg:pl-60 min-w-0">
        <TopBar onMenuToggle={() => setMobileSidebar(true)} />

        <motion.div
          initial={reducedMotion ? undefined : { opacity: 0 }}
          animate={reducedMotion ? undefined : { opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="p-4 md:p-6 lg:p-8"
        >
          <KPICards />

          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <ConversationFeed />
            <div className="flex flex-col gap-4 w-full lg:w-[380px] xl:w-[420px] flex-shrink-0">
              <AgentStatusPanel />
              <GuardrailsLog />
            </div>
          </div>

          <AnalyticsCharts />

          <ProductTable />
        </motion.div>
      </div>
    </div>
  )
}
