"use client"

import { motion, useReducedMotion } from "framer-motion"
import { ArrowRight, Sparkles } from "lucide-react"
import Link from "next/link"

export function CTASection() {
  const reducedMotion = useReducedMotion()

  return (
    <section className="py-16 md:py-24">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
          whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={reducedMotion ? undefined : { once: true }}
          transition={reducedMotion ? undefined : { duration: 0.5 }}
          className="relative overflow-hidden rounded-2xl gradient-border"
        >
          <div className="absolute inset-0">
            <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-primary/20 rounded-full blur-[100px] animate-blob" />
            <div className="absolute bottom-1/2 right-1/4 w-64 h-64 bg-accent/20 rounded-full blur-[100px] animate-blob" style={{ animationDelay: "-4s" }} />
          </div>

          <div className="relative px-6 py-12 md:px-16 md:py-20 text-center">
            <Sparkles className="w-8 h-8 text-primary mx-auto mb-4" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Start Resolving in{" "}
              <span className="text-gradient">30 Seconds</span>
            </h2>
            <p className="text-white/50 max-w-xl mx-auto mb-8 text-lg">
              Join 500+ e-commerce teams automating Tier-1 support with AI agents.
            </p>
            <Link
              href="/dashboard"
              className="group inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary to-primary-600 text-white font-semibold rounded-xl hover:shadow-[0_0_40px_rgba(108,99,255,0.4)] transition-all duration-200"
            >
              Create Your Account
              <ArrowRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
