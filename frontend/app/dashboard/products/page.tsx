"use client"

import { useState, useMemo } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { Search, Package, CheckCircle, XCircle, AlertTriangle, Info } from "lucide-react"
import { products, Product } from "@/lib/products"

const categoryColors: Record<string, string> = {
  Electronics: "bg-primary/10 text-primary border-primary/20",
  Clothing: "bg-accent/10 text-accent border-accent/20",
  Home: "bg-success/10 text-success border-success/20",
  Sports: "bg-warning/10 text-warning border-warning/20",
  Food: "bg-alert/10 text-alert border-alert/20",
  Software: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  Beauty: "bg-pink-500/10 text-pink-400 border-pink-500/20",
}

export default function ProductsPage() {
  const [search, setSearch] = useState("")
  const [activeCategory, setActiveCategory] = useState<string>("all")
  const reducedMotion = useReducedMotion()

  const categories = useMemo(() => Array.from(new Set(products.map(p => p.category))), [])
  const filtered = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.id.toLowerCase().includes(search.toLowerCase())
      const matchCategory = activeCategory === "all" || p.category === activeCategory
      return matchSearch && matchCategory
    })
  }, [search, activeCategory])

  const stats = useMemo(() => ({
    total: products.length,
    returnable: products.filter(p => p.returnEligible).length,
    nonReturnable: products.filter(p => !p.returnEligible).length,
    highValue: products.filter(p => p.price > 500).length,
  }), [])

  return (
    <div className="min-h-screen bg-dark p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
          animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-2xl font-bold mb-1">Product Catalog</h1>
          <p className="text-white/50 text-sm">{stats.total} products across {categories.length} categories</p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Products", value: stats.total, icon: Package, color: "text-primary" },
            { label: "Returnable", value: stats.returnable, icon: CheckCircle, color: "text-success" },
            { label: "Non-Returnable", value: stats.nonReturnable, icon: XCircle, color: "text-alert" },
            { label: "Over $500", value: stats.highValue, icon: AlertTriangle, color: "text-warning" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
              animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={reducedMotion ? undefined : { delay: i * 0.05 }}
              className="glass rounded-xl p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
                <div className="text-xs text-white/40">{stat.label}</div>
              </div>
              <div className="text-2xl font-bold">{stat.value}</div>
            </motion.div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 glass rounded-lg text-sm text-white placeholder-white/30 border border-white/10 focus:border-primary/50 focus:outline-none transition-colors"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            <button
              onClick={() => setActiveCategory("all")}
              className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-all cursor-pointer ${
                activeCategory === "all" ? "bg-primary/15 text-primary border border-primary/20" : "text-white/40 hover:text-white/70 border border-transparent"
              }`}
            >
              All
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-all cursor-pointer ${
                  activeCategory === cat ? "bg-primary/15 text-primary border border-primary/20" : "text-white/40 hover:text-white/70 border border-transparent"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((product, i) => (
            <motion.div
              key={product.id}
              initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
              animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={reducedMotion ? undefined : { delay: i * 0.02 }}
              className="glass rounded-xl p-5 hover:border-primary/30 transition-all duration-300 group"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-white/30">{product.id}</span>
                    <span className={`px-2 py-0.5 text-[10px] font-medium rounded-full border ${categoryColors[product.category] || "bg-white/5 text-white/50 border-white/10"}`}>
                      {product.category}
                    </span>
                  </div>
                  <h3 className="font-semibold text-white group-hover:text-primary transition-colors">{product.name}</h3>
                </div>
              </div>

              <div className="flex items-center gap-3 mb-3">
                <span className="text-lg font-bold text-primary">${product.price.toFixed(2)}</span>
                {product.warrantyMonths && (
                  <span className="text-xs text-white/40">{product.warrantyMonths}mo warranty</span>
                )}
              </div>

              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2 py-0.5 text-[10px] font-medium rounded border ${
                  product.returnEligible ? "bg-success/10 text-success border-success/20" : "bg-alert/10 text-alert border-alert/20"
                }`}>
                  {product.returnEligible ? `${product.returnWindowDays}-day returns` : "Non-Returnable"}
                </span>
              </div>

              <div className="relative group/tooltip">
                <div className="flex items-center gap-1 text-xs text-white/40 cursor-help">
                  <Info className="w-3 h-3" />
                  Return policy
                </div>
                <div className="absolute bottom-full left-0 mb-2 w-64 p-3 rounded-lg bg-dark border border-white/10 shadow-xl opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-200 z-20">
                  <div className="text-xs text-white/80 leading-relaxed">
                    <strong>Window:</strong> {product.returnWindowDays} days<br />
                    <strong>Eligible:</strong> {product.returnEligible ? "Yes" : "No"}<br />
                    {product.warrantyMonths && <><strong>Warranty:</strong> {product.warrantyMonths} months<br /></>}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-white/30">
            <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No products found matching your search</p>
          </div>
        )}
      </div>
    </div>
  )
}