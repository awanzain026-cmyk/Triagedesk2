import type { Metadata } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import { LayoutClient } from "@/components/shared/LayoutClient"

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-jetbrains-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: "TriageDesk — Multi-Agent AI Customer Support",
  description:
    "Resolve 80% of support tickets in under 30 seconds with six specialized AI agents. 24/7 automated returns, billing, tracking, and escalations.",
  keywords: [
    "AI customer support",
    "automated returns",
    "multi-agent system",
    "e-commerce support",
    "triage",
  ],
  openGraph: {
    title: "TriageDesk — AI-Powered Customer Support",
    description:
      "Six specialized AI agents handling returns, billing, tracking, and escalations 24/7.",
    type: "website",
    siteName: "TriageDesk",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans bg-dark text-white antialiased`}
      >
        <LayoutClient>{children}</LayoutClient>
      </body>
    </html>
  )
}
