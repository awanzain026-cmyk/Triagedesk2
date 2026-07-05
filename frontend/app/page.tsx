import { Hero } from "@/components/home/Hero"
import { ComparisonTable } from "@/components/home/ComparisonTable"
import { AgentCards } from "@/components/home/AgentCards"
import { AgentFlowVisualizer } from "@/components/home/AgentFlowVisualizer"
import { KPIDashboard } from "@/components/home/KPIDashboard"
import { IntegrationsGrid } from "@/components/home/IntegrationsGrid"
import { GuardrailsSection } from "@/components/home/GuardrailsSection"
import { CTASection } from "@/components/home/CTASection"
import { TryItLiveSection } from "@/components/home/TryItLiveSection"

export default function HomePage() {
  return (
    <>
      <Hero />
      <ComparisonTable />
      <AgentCards />
      <AgentFlowVisualizer />
      <TryItLiveSection />
      <KPIDashboard />
      <IntegrationsGrid />
      <GuardrailsSection />
      <CTASection />
    </>
  )
}
