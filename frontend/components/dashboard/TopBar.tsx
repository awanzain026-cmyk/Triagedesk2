"use client"

import { useState, useEffect } from "react"
import { Search, Bell, Menu } from "lucide-react"

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

export function TopBar({ onMenuToggle }: { onMenuToggle?: () => void }) {
  const [greeting, setGreeting] = useState("")

  useEffect(() => {
    setGreeting(getGreeting())
  }, [])

  return (
    <header className="h-16 border-b border-white/5 bg-dark/80 backdrop-blur-xl flex items-center px-4 md:px-6 lg:px-8">
      <button
        onClick={onMenuToggle}
        className="lg:hidden p-2 text-white/60 hover:text-white mr-3 cursor-pointer"
        aria-label="Toggle menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      <h1 className="text-lg font-semibold flex-1">
        {greeting},{" "}
        <span className="text-gradient">John</span>
      </h1>

      <div className="hidden md:flex items-center gap-2 flex-1 max-w-md mx-4">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            type="text"
            placeholder="Search conversations, customers..."
            className="w-full pl-10 pr-4 py-2 glass rounded-lg text-sm text-white placeholder-white/30 border border-white/5 focus:border-primary/50 focus:outline-none transition-colors"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="relative p-2 text-white/40 hover:text-white transition-colors cursor-pointer" aria-label="Notifications">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-alert rounded-full" />
        </button>
        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success/10 border border-success/20 text-[10px] font-medium text-success">
          <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse-glow" />
          Live
        </span>
      </div>
    </header>
  )
}
