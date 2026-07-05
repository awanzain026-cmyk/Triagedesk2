"use client"

import { useState } from "react"
import { TryItLive } from "@/components/home/TryItLive"

export function TryItLiveSection() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true)
    setResult(null)
    try {
      const response = await fetch("/api/ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: "DEMO-USER",
          customerName: "Demo Customer",
          message: formData.get("message"),
          orderId: formData.get("productId") as string || "ORD-DEMO-001",
          orderValue: parseFloat(formData.get("orderValue") as string),
          daysSincePurchase: parseInt(formData.get("daysSincePurchase") as string),
          productCategory: formData.get("productCategory") as string,
          previousReturns: parseInt(formData.get("previousReturns") as string)
        })
      })
      const data = await response.json()
      setResult(data)
    } catch (error) {
      console.error("API Error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const reset = () => {
    setResult(null)
    setIsLoading(false)
  }

  return (
    <TryItLive
      onSubmit={handleSubmit}
      isLoading={isLoading}
      result={result}
      reset={reset}
    />
  )
}