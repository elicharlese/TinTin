import React from "react"
import { BarChart3, CreditCard, LineChart, PiggyBank, Sparkles, Shield } from "lucide-react"

export default function FeaturesSection() {
  return (
    <section id="features" className="container mx-auto px-4 py-20 md:py-24">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to master your finances</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Powerful tools designed to give you complete control over your financial future
        </p>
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
    </section>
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
    <div className="bg-card border rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="mb-3">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  )
}
