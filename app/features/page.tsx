import React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, BarChart3, CreditCard, LineChart, PiggyBank, Sparkles, Shield } from "lucide-react"
import { LandingNav } from "@/components/landing/landing-nav"
import LandingFooter from "@/components/landing/landing-footer"

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/80 flex flex-col">
      <LandingNav className="sticky top-0 z-40 border-b border-white/10 bg-background/80 backdrop-blur-xl" />
      <main className="flex-1">
        <section className="container mx-auto px-4 py-16 md:py-24 space-y-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Everything you need to master your finances</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Powerful tools designed to give you complete control over your financial future
            </p>
            <Button
              asChild
              size="lg"
              className="text-lg px-8 py-6 rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
            >
              <Link href="/app">
                Get Started <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <FeatureCard
            icon={<BarChart3 className="h-10 w-10 text-primary" />}
            title="Smart Budgeting"
            description="Create custom budgets and track your spending with intuitive visualizations and real-time updates."
          />

          <FeatureCard
            icon={<PiggyBank className="h-10 w-10 text-primary" />}
            title="Goal Tracking"
            description="Set financial goals and watch your progress with motivating visuals and milestone celebrations."
          />

          <FeatureCard
            icon={<CreditCard className="h-10 w-10 text-primary" />}
            title="Account Management"
            description="Connect all your accounts in one place for a complete picture of your financial health."
          />

          <FeatureCard
            icon={<LineChart className="h-10 w-10 text-primary" />}
            title="Investment Tracking"
            description="Monitor your investments and analyze performance with detailed charts and insights."
          />

          <FeatureCard
            icon={<Sparkles className="h-10 w-10 text-primary" />}
            title="AI Insights"
            description="Get personalized financial advice and spending insights powered by advanced AI."
          />

          <FeatureCard
            icon={<Shield className="h-10 w-10 text-primary" />}
            title="Bank-Level Security"
            description="Your data is protected with industry-leading encryption and security practices."
          />
          </div>
          <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Ready to take control?</h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Join thousands of users who have transformed their financial lives with TinTin.
            </p>
            <Button
              asChild
              size="lg"
              className="text-lg px-8 py-6 rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
            >
              <Link href="/app">
                Start Your Journey <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <LandingFooter />
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="bg-card border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-3">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  )
}