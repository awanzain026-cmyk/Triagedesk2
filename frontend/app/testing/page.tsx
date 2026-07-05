"use client"

import { useState, useCallback } from "react"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"
import { TestCase, TEST_CASES } from "@/lib/tests/testCases"
import { Play, CheckCircle, XCircle, Loader2, ChevronDown, ChevronRight, Clock, AlertCircle } from "lucide-react"

type FilterType = "all" | "passed" | "failed"

export default function TestingPage() {
  const [results, setResults] = useState<Map<string, { passed: boolean; data: any; time: number }>>(new Map())
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [activeFilter, setActiveFilter] = useState<FilterType>("all")
  const [expandedRow, setExpandedRow] = useState<string | null>(null)
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const reducedMotion = useReducedMotion()

  const runSingleTest = useCallback(async (tc: TestCase): Promise<{ passed: boolean; data: any; time: number }> => {
    const start = Date.now()
    try {
      const res = await fetch("/api/ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tc.input)
      })
      const data = await res.json()
      const passed = data.intent === tc.expectedIntent &&
        data.escalated === tc.expectedEscalated
      return { passed, data, time: Date.now() - start }
    } catch {
      return { passed: false, data: null, time: Date.now() - start }
    }
  }, [])

  const runAllTests = async () => {
    setRunning(true)
    setResults(new Map())
    setProgress(0)

    const batchSize = 5
    const newResults = new Map<string, { passed: boolean; data: any; time: number }>()
    const allTests = TEST_CASES

    for (let i = 0; i < allTests.length; i += batchSize) {
      const batch = allTests.slice(i, i + batchSize)
      const batchResults = await Promise.all(batch.map(tc => runSingleTest(tc)))
      batchResults.forEach((result, idx) => {
        newResults.set(allTests[i + idx].id, result)
      })
      setResults(new Map(newResults))
      setProgress(newResults.size)
    }

    setRunning(false)
  }

  const filtered = TEST_CASES.filter(tc => {
    const result = results.get(tc.id)
    const filterMatch = activeFilter === "all" ||
      (activeFilter === "passed" && result?.passed) ||
      (activeFilter === "failed" && result && !result.passed) ||
      (activeFilter === "passed" && !result) ||
      (activeFilter === "failed" && !result) ||
      (result === undefined)

    if (activeFilter === "all" || activeFilter === "passed" && result === undefined || activeFilter === "failed" && result === undefined) {
      return categoryFilter === "all" || tc.category === categoryFilter
    }
    if (activeFilter === "passed" && result?.passed) {
      return categoryFilter === "all" || tc.category === categoryFilter
    }
    if (activeFilter === "failed" && result && !result.passed) {
      return categoryFilter === "all" || tc.category === categoryFilter
    }
    return false
  })

  const passed = Array.from(results.values()).filter(r => r.passed).length
  const failed = Array.from(results.values()).filter(r => !r.passed).length
  const totalRun = passed + failed
  const passRate = totalRun > 0 ? Math.round((passed / totalRun) * 100) : 0
  const avgTime = totalRun > 0
    ? Math.round(Array.from(results.values()).reduce((s, r) => s + r.time, 0) / totalRun)
    : 0

  const categories = Array.from(new Set(TEST_CASES.map(tc => tc.category)))

  return (
    <div className="min-h-screen bg-dark p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold mb-1">Agent Pipeline Test Suite</h1>
            <p className="text-white/50 text-sm">100 test cases across all agent scenarios</p>
          </div>
          <button
            onClick={runAllTests}
            disabled={running}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white font-medium rounded-lg hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
          >
            {running ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Run All Tests
              </>
            )}
          </button>
        </div>

        {running && (
          <div className="mb-6">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-white/60">Progress: {progress}/{TEST_CASES.length}</span>
              <span className="text-primary">{Math.round((progress / TEST_CASES.length) * 100)}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(progress / TEST_CASES.length) * 100}%` }}
                className="h-full bg-primary rounded-full"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
          <div className="glass rounded-xl p-4">
            <div className="text-2xl font-bold">{totalRun}</div>
            <div className="text-xs text-white/40">Tests Run</div>
          </div>
          <div className="glass rounded-xl p-4">
            <div className="text-2xl font-bold text-success">{passed}</div>
            <div className="text-xs text-white/40">Passed</div>
          </div>
          <div className="glass rounded-xl p-4">
            <div className="text-2xl font-bold text-alert">{failed}</div>
            <div className="text-xs text-white/40">Failed</div>
          </div>
          <div className="glass rounded-xl p-4">
            <div className={`text-2xl font-bold ${passRate >= 80 ? "text-success" : passRate >= 50 ? "text-warning" : "text-alert"}`}>
              {passRate}%
            </div>
            <div className="text-xs text-white/40">Pass Rate</div>
          </div>
          <div className="glass rounded-xl p-4">
            <div className="text-2xl font-bold text-accent">{avgTime}ms</div>
            <div className="text-xs text-white/40">Avg Response</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-4">
          <div className="flex gap-1 mr-4">
            {(["all", "passed", "failed"] as const).map(f => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`px-3 py-1 text-xs rounded-lg font-medium transition-all cursor-pointer ${
                  activeFilter === f ? "bg-primary/15 text-primary border border-primary/20" : "text-white/40 hover:text-white/70 border border-transparent"
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1">
            <button
              onClick={() => setCategoryFilter("all")}
              className={`px-3 py-1 text-xs rounded-lg font-medium transition-all cursor-pointer ${
                categoryFilter === "all" ? "bg-primary/15 text-primary border border-primary/20" : "text-white/40 hover:text-white/70 border border-transparent"
              }`}
            >
              All
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1 text-xs rounded-lg font-medium transition-all cursor-pointer ${
                  categoryFilter === cat ? "bg-primary/15 text-primary border border-primary/20" : "text-white/40 hover:text-white/70 border border-transparent"
                }`}
              >
                {cat.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>

        <div className="glass rounded-xl overflow-hidden">
          <div className="max-h-[600px] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-dark z-10">
                <tr className="text-xs text-white/30 uppercase tracking-wider border-b border-white/5">
                  <th className="text-left p-3 font-medium w-24">ID</th>
                  <th className="text-left p-3 font-medium">Description</th>
                  <th className="text-left p-3 font-medium w-28">Category</th>
                  <th className="text-left p-3 font-medium w-36">Expected Intent</th>
                  <th className="text-left p-3 font-medium w-36">Actual Intent</th>
                  <th className="text-center p-3 font-medium w-20">Escalated</th>
                  <th className="text-center p-3 font-medium w-20">Status</th>
                  <th className="text-right p-3 font-medium w-20">Time</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(tc => {
                  const result = results.get(tc.id)
                  const isRunning = running && !result
                  const isExpanded = expandedRow === tc.id

                  return (
                    <tr
                      key={tc.id}
                      onClick={() => setExpandedRow(isExpanded ? null : tc.id)}
                      className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors cursor-pointer"
                    >
                      <td className="p-3 text-xs font-mono text-primary/80">{tc.id}</td>
                      <td className="p-3 text-sm text-white/80">
                        <div className="flex items-center gap-2">
                          {tc.description}
                          {isExpanded ? <ChevronDown className="w-3 h-3 text-white/30 flex-shrink-0" /> : <ChevronRight className="w-3 h-3 text-white/30 flex-shrink-0" />}
                        </div>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 text-[10px] font-medium rounded-full border ${
                          tc.category === "return_approved" ? "bg-success/10 text-success border-success/20" :
                          tc.category === "return_denied" ? "bg-alert/10 text-alert border-alert/20" :
                          tc.category === "escalation" ? "bg-warning/10 text-warning border-warning/20" :
                          tc.category === "order_status" ? "bg-accent/10 text-accent border-accent/20" :
                          tc.category === "billing" ? "bg-primary/10 text-primary border-primary/20" :
                          "bg-white/5 text-white/50 border-white/10"
                        }`}>
                          {tc.category.replace("_", " ")}
                        </span>
                      </td>
                      <td className="p-3 text-xs text-white/50 font-mono">{tc.expectedIntent.replace("_", " ")}</td>
                      <td className="p-3 text-xs font-mono">
                        {result ? (
                          <span className={result.data?.intent === tc.expectedIntent ? "text-success" : "text-alert"}>
                            {result.data?.intent?.replace("_", " ") || "N/A"}
                          </span>
                        ) : (
                          <span className="text-white/20">—</span>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        {result ? (
                          <span className={`px-1.5 py-0.5 text-[10px] font-medium rounded ${
                            result.data?.escalated ? "bg-alert/10 text-alert" : "bg-success/10 text-success"
                          }`}>
                            {result.data?.escalated ? "Yes" : "No"}
                          </span>
                        ) : (
                          <span className="text-white/20">—</span>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        {isRunning ? (
                          <Loader2 className="w-4 h-4 animate-spin text-primary mx-auto" />
                        ) : result ? (
                          result.passed ? (
                            <CheckCircle className="w-4 h-4 text-success mx-auto" />
                          ) : (
                            <XCircle className="w-4 h-4 text-alert mx-auto" />
                          )
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-white/20 mx-auto" />
                        )}
                      </td>
                      <td className="p-3 text-right">
                        {result ? (
                          <span className="text-xs text-white/40 font-mono">{result.time}ms</span>
                        ) : (
                          <span className="text-white/20">—</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <AnimatePresence>
          {expandedRow && results.has(expandedRow) && (
            <motion.div
              initial={reducedMotion ? undefined : { opacity: 0, y: -20 }}
              animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -20 }}
              className="mt-4 glass rounded-xl p-4"
            >
              <h3 className="text-sm font-semibold mb-4">Agent Chain: {expandedRow}</h3>
              {results.get(expandedRow)?.data?.agentChain?.map((agent: any, i: number) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-white/5 mb-2">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold bg-primary/20 text-primary">{i + 1}</div>
                  <div className="flex-1">
                    <div className="font-medium text-white">{agent.agentName}</div>
                    <div className="text-white/50 text-sm">{agent.output}</div>
                    <div className="text-white/30 text-xs">{agent.processingTimeMs}ms</div>
                  </div>
                  {agent.success ? <CheckCircle className="w-4 h-4 text-success" /> : <XCircle className="w-4 h-4 text-alert" />}
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}