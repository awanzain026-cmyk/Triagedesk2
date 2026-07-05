"use client"

import { motion, useReducedMotion } from "framer-motion"
import type { ReactNode } from "react"

interface GlassCardProps {
  children: ReactNode
  className?: string
  hover?: boolean
  glowColor?: string
  onClick?: () => void
}

export function GlassCard({
  children,
  className = "",
  hover = false,
  glowColor,
  onClick,
}: GlassCardProps) {
  const reducedMotion = useReducedMotion()

  return (
    <motion.div
      whileHover={hover && !reducedMotion ? { scale: 1.02, y: -4 } : undefined}
      transition={{ duration: 0.2, ease: "easeOut" }}
      onClick={onClick}
      className={`glass rounded-xl p-6 transition-all duration-200 ${
        hover ? "cursor-pointer" : ""
      } ${glowColor ? `hover:shadow-[0_0_30px_${glowColor}15]` : ""} ${className}`}
    >
      {children}
    </motion.div>
  )
}
