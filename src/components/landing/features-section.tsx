import React from "react"
import { BarChart3, CreditCard, LineChart, PiggyBank, Sparkles, Shield } from "lucide-react"

export default function FeaturesSection() {
  const features = [
    {
      icon: <BarChart3 className="h-10 w-10 text-primary" />,
      title: "Advanced Cash Flow Analytics",
      description: "Interactive charts with forecasting, volatility analysis, and market correlations. Export data and track trends with moving averages.",
      badge: "New",
      category: "Analytics",
    },
    {
      icon: <PiggyBank className="h-10 w-10 text-primary" />,
      title: "Crypto Wallet Management",
      description: "Seamless multi-wallet support with real-time price feeds from CoinGecko. Track assets, execute swaps, and monitor transactions.",
      badge: "Enterprise",
      category: "Crypto",
    },
    {
      icon: <CreditCard className="h-10 w-10 text-primary" />,
      title: "Multi-Account Synchronization",
      description: "Connect personal, business, and crypto accounts. Real-time sync with advanced categorization and reconciliation tools.",
      badge: "Pro",
      category: "Integration",
    },
    {
      icon: <LineChart className="h-10 w-10 text-primary" />,
      title: "Portfolio Optimization",
      description: "AI-powered investment tracking with ROI calculations, benchmark comparisons, and predictive analytics for future performance.",
      badge: "AI",
      category: "Investment",
    },
    {
      icon: <Sparkles className="h-10 w-10 text-primary" />,
      title: "API & Third-Party Integrations",
      description: "Connect with brokers, banks, and financial services. RESTful APIs for custom integrations and automated workflows.",
      badge: "Enterprise",
      category: "Integration",
    },
    {
      icon: <Shield className="h-10 w-10 text-primary" />,
      title: "Enterprise-Grade Security",
      description: "Bank-level encryption, multi-user collaboration with role-based access, audit trails, and compliance-ready architecture.",
      badge: "Security",
      category: "Enterprise",
    },
  ]

  return (
    <section id="features" className="container mx-auto px-4 py-20 md:py-24">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to master your finances</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Powerful tools designed to give you complete control over your financial future
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {features.map((feature, index) => (
          <FeatureCard
            key={feature.title}
            icon={feature.icon}
            title={feature.title}
            description={feature.description}
            badge={feature.badge}
            category={feature.category}
            index={index}
          />
        ))}
      </div>
    </section>
  )
}

function FeatureCard({
  icon,
  title,
  description,
  badge,
  category,
  index,
}: {
  icon: React.ReactNode
  title: string
  description: string
  badge?: string
  category?: string
  index: number
}) {
  const getBadgeColor = (badge?: string) => {
    switch (badge) {
      case "New": return "bg-green-500/10 text-green-600 border-green-500/20"
      case "Enterprise": return "bg-purple-500/10 text-purple-600 border-purple-500/20"
      case "Pro": return "bg-blue-500/10 text-blue-600 border-blue-500/20"
      case "AI": return "bg-orange-500/10 text-orange-600 border-orange-500/20"
      case "Security": return "bg-red-500/10 text-red-600 border-red-500/20"
      default: return "bg-gray-500/10 text-gray-600 border-gray-500/20"
    }
  }

  return (
    <div
      className="feature-card group relative overflow-hidden rounded-2xl border border-border/50 bg-card/90 p-6 shadow-lg transition-colors duration-300 hover:border-primary/50 hover:shadow-primary/20"
    >
      <div className="pointer-events-none absolute inset-0 bg-white/5 backdrop-blur-[2px] opacity-0 transition-opacity duration-300 group-hover:opacity-100 z-0" />
      <CoinsOverlay />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className="rounded-xl bg-primary/5 p-3 text-primary transition-colors group-hover:bg-primary/10">
            {icon}
          </div>
          {badge && (
            <span className={`text-xs px-2 py-1 rounded-full border font-medium ${getBadgeColor(badge)}`}>
              {badge}
            </span>
          )}
        </div>

        {category && (
          <div className="text-xs text-muted-foreground uppercase tracking-wide font-medium mb-2">
            {category}
          </div>
        )}

        <h3 className="text-lg font-semibold tracking-tight mb-2 transition-colors group-hover:text-primary">{title}</h3>
        <p className="text-muted-foreground leading-relaxed text-sm">{description}</p>
      </div>
      <div
        className="absolute inset-0 pointer-events-none opacity-0 transition-opacity duration-300 group-hover:opacity-100 z-0"
        style={{ background: "radial-gradient(circle at top, hsl(var(--primary)/0.12), transparent 55%)" }}
      />
    </div>
  )
}

function CoinsOverlay() {
  const coins = [
    { left: "18%", top: "68%", delay: "0s", duration: "2.4s", scale: 1 },
    { left: "70%", top: "58%", delay: "0.25s", duration: "2.8s", scale: 0.85 },
    { left: "40%", top: "35%", delay: "0.4s", duration: "2.2s", scale: 0.75 },
    { left: "60%", top: "25%", delay: "0.55s", duration: "2.6s", scale: 0.9 },
  ]

  return (
    <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 z-0">
      {coins.map((coin, index) => (
        <div
          key={index}
          className="pixel-coin"
          style={{
            left: coin.left,
            top: coin.top,
            animationDelay: coin.delay,
            animationDuration: coin.duration,
            transform: `scale(${coin.scale})`,
          }}
        />
      ))}
    </div>
  )
}
