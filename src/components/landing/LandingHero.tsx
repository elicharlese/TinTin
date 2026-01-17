import Image from "next/image"
import React from "react"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function LandingHero() {
  const { enableDemoMode } = useAuth()
  const router = useRouter()

  const handleDemoAccess = () => {
    enableDemoMode()
    router.push("/dashboard")
  }

  return (
    <div className="container mx-auto px-4 py-12 flex flex-col items-center text-center">
      {/* Announcement Banner */}
      <div className="animate-float inline-flex items-center gap-2 rounded-full bg-muted px-4 py-1.5 text-sm font-medium mb-6">
        <span className="text-primary">✨ New Feature</span>
        <span className="text-muted-foreground">AI-Powered Financial Insights</span>
      </div>

      {/* Main Heading */}
      <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
        Take Control of Your <span className="text-primary">Financial Future</span>
      </h1>

      {/* Subheading */}
      <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-8">
        TinTin helps you track expenses, manage budgets, and reach your financial goals with powerful tools and
        beautiful visualizations.
      </p>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 mb-10">
        <Button
          asChild
          size="lg"
          className="text-lg px-8 py-6 rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
        >
          <Link href="/dashboard">
            <span className="inline-flex items-center gap-2">
              Get Started
              <ArrowRight className="h-5 w-5" />
            </span>
          </Link>
        </Button>

        <Button variant="outline" size="lg" className="text-lg px-8 py-6 rounded-xl" onClick={handleDemoAccess}>
          Try Demo
        </Button>
      </div>

      {/* Hero Image/Dashboard Preview */}
      <div className="relative">
        <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-primary to-primary-foreground/20 opacity-70 blur-xl"></div>
        <div className="relative rounded-2xl border bg-card p-1 shadow-xl">
          <Image
            src="/placeholder.jpg"
            alt="TinTin Dashboard Preview - Budget tracking, investment management, and financial insights"
            className="rounded-xl shadow-lg w-full max-w-4xl"
            width={1440}
            height={900}
            priority
          />
        </div>
      </div>
    </div>
  )
}
