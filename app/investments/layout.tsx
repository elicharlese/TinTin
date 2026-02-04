"use client"

import { LandingNav } from "@/components/landing/landing-nav"

export default function InvestmentsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/80 font-quicksand">
      <LandingNav />
      <main>
        {children}
      </main>
    </div>
  )
}
