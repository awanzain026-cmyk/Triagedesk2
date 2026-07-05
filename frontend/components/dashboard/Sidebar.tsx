"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Hexagon, LayoutDashboard, MessageCircle, Bot, Package, BarChart3, FlaskConical, Settings, LogOut, X } from "lucide-react"
import { DASHBOARD_NAV } from "@/lib/constants"

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  MessageCircle,
  Bot,
  Package,
  BarChart3,
  FlaskConical,
  Settings,
}

interface SidebarProps {
  mobile?: boolean
  onClose?: () => void
}

export function Sidebar({ mobile, onClose }: SidebarProps) {
  const pathname = usePathname()

  return (
    <aside
      className={`flex-col w-60 ${
        mobile ? "flex" : "hidden lg:flex"
      } h-full bg-dark-100 border-r border-white/5`}
    >
      <div className="p-5 border-b border-white/5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2" onClick={mobile ? onClose : undefined}>
          <Hexagon className="w-6 h-6 text-primary" />
          <span className="text-base font-semibold">
            Triage<span className="text-primary">Desk</span>
          </span>
        </Link>
        {mobile && onClose && (
          <button onClick={onClose} className="p-1 text-white/40 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {DASHBOARD_NAV.map((item) => {
          const Icon = iconMap[item.icon]
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={mobile ? onClose : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                isActive
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "text-white/40 hover:text-white hover:bg-white/5"
              }`}
            >
              {Icon && <Icon className="w-4 h-4" />}
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="p-3 border-t border-white/5">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/40 hover:text-white hover:bg-white/5 transition-all duration-200 cursor-pointer">
          <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-medium text-primary">
            JD
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm text-white/80 truncate">John Doe</div>
            <div className="text-[10px] text-white/30">Admin</div>
          </div>
          <LogOut className="w-3.5 h-3.5" />
        </div>
      </div>
    </aside>
  )
}
