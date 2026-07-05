"use client"

import { useState } from "react"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"
import { GlassCard } from "@/components/shared/GlassCard"
import { products } from "@/lib/mockData"
import { Plus, X, Check } from "lucide-react"

export function ProductTable() {
  const [showModal, setShowModal] = useState(false)
  const reducedMotion = useReducedMotion()

  return (
    <>
      <GlassCard>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold">Your Products in System</h3>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white text-xs font-medium rounded-lg hover:bg-primary-600 transition-all duration-200 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Product
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-white/30 uppercase tracking-wider border-b border-white/5">
                <th className="text-left pb-3 font-medium">Product</th>
                <th className="text-left pb-3 font-medium">Return Window</th>
                <th className="text-left pb-3 font-medium">Category</th>
                <th className="text-left pb-3 font-medium">Eligible</th>
                <th className="text-right pb-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product, i) => (
                <motion.tr
                  key={product.name}
                  initial={reducedMotion ? undefined : { opacity: 0, y: 10 }}
                  animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                  transition={reducedMotion ? undefined : { delay: i * 0.05 }}
                  className="border-b border-white/5 last:border-0"
                >
                  <td className="py-3 text-sm font-medium">{product.name}</td>
                  <td className="py-3 text-sm text-white/50">{product.returnWindow}</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 text-[10px] rounded-full bg-white/5 text-white/50">
                      {product.category}
                    </span>
                  </td>
                  <td className="py-3">
                    {product.returnEligible ? (
                      <Check className="w-4 h-4 text-success" />
                    ) : (
                      <X className="w-4 h-4 text-alert" />
                    )}
                  </td>
                  <td className="py-3 text-right">
                    <button className="px-2.5 py-1 text-[10px] text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer">
                      Edit
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0 }}
            animate={reducedMotion ? undefined : { opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={reducedMotion ? undefined : { opacity: 0, scale: 0.95, y: 20 }}
              animate={reducedMotion ? undefined : { opacity: 1, scale: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="glass rounded-2xl p-6 w-full max-w-md"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">Add Product</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-1 text-white/40 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                <div>
                  <label className="block text-xs text-white/40 mb-1.5">
                    Product Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Wireless Headphones"
                    className="w-full px-3.5 py-2.5 glass rounded-lg text-sm text-white placeholder-white/20 border border-white/10 focus:border-primary/50 focus:outline-none transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-white/40 mb-1.5">
                      Return Window
                    </label>
                    <select className="w-full px-3.5 py-2.5 glass rounded-lg text-sm text-white border border-white/10 focus:border-primary/50 focus:outline-none transition-colors appearance-none">
                      <option value="14">14 days</option>
                      <option value="30">30 days</option>
                      <option value="60">60 days</option>
                      <option value="90">90 days</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-white/40 mb-1.5">
                      Category
                    </label>
                    <select className="w-full px-3.5 py-2.5 glass rounded-lg text-sm text-white border border-white/10 focus:border-primary/50 focus:outline-none transition-colors appearance-none">
                      <option>Electronics</option>
                      <option>Fitness</option>
                      <option>Beauty</option>
                      <option>Home</option>
                      <option>Fashion</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="eligible"
                    defaultChecked
                    className="rounded border-white/20 text-primary focus:ring-primary"
                  />
                  <label htmlFor="eligible" className="text-xs text-white/60">
                    Return eligible
                  </label>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-4 py-2.5 text-sm text-white/60 border border-white/10 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-600 transition-all duration-200 cursor-pointer"
                  >
                    Add Product
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
