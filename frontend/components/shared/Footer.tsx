import Link from "next/link"
import type { ElementType } from "react"
import { Hexagon, Github, Linkedin, Twitter } from "lucide-react"
import { SITE, NAV_LINKS, SOCIAL_LINKS } from "@/lib/constants"

const iconMap: Record<string, ElementType> = {
  github: Github,
  linkedin: Linkedin,
  twitter: Twitter,
}

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-dark-100">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Hexagon className="w-6 h-6 text-primary" />
              <span className="text-base font-semibold">
                Triage<span className="text-primary">Desk</span>
              </span>
            </Link>
            <p className="text-sm text-white/40 max-w-sm leading-relaxed">
              {SITE.tagline}. Six specialized AI agents that autonomously
              handle returns, billing, tracking, and escalations — 24/7.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-white/60 uppercase tracking-wider mb-4">
              Links
            </h4>
            <ul className="space-y-2.5">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/40 hover:text-white/80 transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-white/60 uppercase tracking-wider mb-4">
              Connect
            </h4>
            <div className="flex gap-3">
              {SOCIAL_LINKS.map((link) => {
                const Icon = iconMap[link.icon]
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-white/40 hover:text-white hover:bg-white/5 rounded-lg transition-all duration-200"
                    aria-label={link.label}
                  >
                    {Icon && <Icon className="w-5 h-5" />}
                  </a>
                )
              })}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/5 text-center md:text-left">
          <p className="text-xs text-white/30">{SITE.copyright}</p>
        </div>
      </div>
    </footer>
  )
}
