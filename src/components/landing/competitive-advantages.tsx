import React from "react"
import { CheckCircle, Zap, Shield, Users, BarChart3, Bitcoin, TrendingUp, Lock, Coffee } from "lucide-react"
import { cn } from "@/lib/utils"

export default function CompetitiveAdvantages() {
  const advantages = [
    {
      icon: <Bitcoin className="h-8 w-8 text-primary" />,
      title: "Native Crypto Integration",
      description: "Unlike traditional finance apps, we offer seamless crypto wallet management with real-time prices, swap functionality, and multi-chain support.",
      vsCompetitors: "Crypto support is afterthought"
    },
    {
      icon: <BarChart3 className="h-8 w-8 text-primary/80" />,
      title: "Advanced Analytics Engine",
      description: "Our AI-powered forecasting, volatility analysis, and market correlation tools provide insights that basic budgeting apps can't match.",
      vsCompetitors: "Competitors offer basic charts"
    },
    {
      icon: <TrendingUp className="h-8 w-8 text-primary/70" />,
      title: "Real-Time Market Data",
      description: "Live price feeds, market indicators, and benchmark comparisons integrated directly into your financial analysis.",
      vsCompetitors: "Market data costs extra"
    },
    {
      icon: <Users className="h-8 w-8 text-primary/60" />,
      title: "Enterprise Collaboration",
      description: "Multi-user teams, role-based access, audit trails, and API integrations designed for businesses and financial professionals.",
      vsCompetitors: "Limited collaboration elsewhere"
    },
    {
      icon: <Shield className="h-8 w-8 text-primary/90" />,
      title: "Bank-Grade Security",
      description: "End-to-end encryption, SOC 2 compliance, multi-factor authentication, and secure API key management.",
      vsCompetitors: "Security is basic elsewhere"
    },
    {
      icon: <Zap className="h-8 w-8 text-primary/75" />,
      title: "API-First Architecture",
      description: "RESTful APIs, webhooks, and third-party integrations allow seamless connection with your existing financial ecosystem.",
      vsCompetitors: "Integrations often closed"
    }
  ]

  const comparisons = [
    {
      feature: "Real-time Crypto Prices",
      tintin: true,
      ynab: false,
      monarch: false,
      mint: false,
    },
    {
      feature: "Advanced Cash Flow Forecasting",
      tintin: true,
      ynab: true,
      monarch: true,
      mint: false,
    },
    {
      feature: "Multi-Account Sync",
      tintin: true,
      ynab: true,
      monarch: true,
      mint: true,
    },
    {
      feature: "API / Webhooks",
      tintin: true,
      ynab: true,
      monarch: false,
      mint: false,
    },
    {
      feature: "Enterprise Security",
      tintin: true,
      ynab: false,
      monarch: false,
      mint: false,
    },
    {
      feature: "Team Collaboration",
      tintin: true,
      ynab: false,
      monarch: false,
      mint: false,
    },
  ]

  return (
    <section id="advantages" className="w-full px-4 py-20 md:py-24 bg-muted/30 lg:px-8 xl:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-4">
        <div className="inline-flex items-center gap-3 rounded-full border border-primary/20 bg-primary/10 px-5 py-2">
          <Coffee className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold tracking-wide text-primary">Brewed for serious operators</span>
        </div>
        <h2 className="text-3xl md:text-4xl font-bold">
          Why Choose <span className="text-primary">TinTin</span>?
        </h2>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          Built for modern finance professionals who need more than basic budgeting tools.
          Here&apos;s how we stack up against the competition.
        </p>
        </div>

      {/* Key Advantages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
        {advantages.map((advantage, index) => (
          <div
            key={advantage.title}
            className={cn(
              "advantage-card group relative overflow-hidden rounded-xl border bg-card p-6 shadow-sm transition-all duration-300",
              "hover:shadow-lg"
            )}
            style={{ animationDelay: `${index * 100}ms`, animationFillMode: "both" }}
          >
            <div className="pointer-events-none absolute inset-0 bg-white/5 backdrop-blur-[3px] opacity-0 transition-opacity duration-300 group-hover:opacity-100 z-0" />
            <div className="pixel-wave-layer z-0" />
            {[
              { top: "10%", left: "14%", variant: "up", delay: "0ms" },
              { top: "22%", right: "12%", variant: "down", delay: "80ms" },
              { bottom: "18%", left: "26%", variant: "up", delay: "150ms" },
            ].map((coin, coinIndex) => (
              <span
                key={`${advantage.title}-coin-${coinIndex}`}
                className={cn(
                  "pixel-coin",
                  coin.variant === "up" ? "pixel-coin-up" : "pixel-coin-down"
                )}
                style={{
                  top: coin.top,
                  bottom: coin.bottom,
                  left: coin.left,
                  right: coin.right,
                  animationDelay: coin.delay,
                }}
              />
            ))}
            <div className="relative z-10 flex h-full flex-col">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg" style={{ backgroundColor: "color-mix(in srgb, hsl(var(--primary)) 12%, transparent)" }}>
                  {advantage.icon}
                </div>
                <h3 className="text-xl font-semibold">{advantage.title}</h3>
              </div>
              <p className="text-muted-foreground mb-3 leading-relaxed">
                {advantage.description}
              </p>
              <div className="mt-auto pt-4">
                <div className="vs-competitor text-sm font-medium text-[#d0f2c0]">
                  <span className="advantage-dots" aria-hidden />
                  <span>{advantage.vsCompetitors}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Feature Comparison Table */}
      <div className="bg-card border rounded-xl p-8 shadow-sm">
        <h3 className="text-2xl font-bold text-center mb-8">Feature Comparison</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm table-fixed">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-2 font-semibold w-2/5">Feature</th>
                <th className="text-center py-3 px-1 font-semibold text-primary">TinTin</th>
                <th className="text-center py-3 px-1 font-semibold text-muted-foreground">YNAB</th>
                <th className="text-center py-3 px-1 font-semibold text-muted-foreground">Monarch Money</th>
                <th className="text-center py-3 px-1 font-semibold text-muted-foreground">Intuit Mint</th>
              </tr>
            </thead>
            <tbody>
              {comparisons.map((comparison) => (
                <tr key={comparison.feature} className="border-b border-border/50">
                  <td className="py-4 px-2 font-medium">{comparison.feature}</td>
                  <td className="text-center py-4 px-1">
                    <CheckCircle className="h-5 w-5 text-green-500 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-1">
                    {comparison.ynab ? (
                      <CheckCircle className="h-5 w-5 text-green-500 mx-auto" />
                    ) : (
                      <div className="w-5 h-5 border-2 border-muted-foreground/30 rounded-full mx-auto" />
                    )}
                  </td>
                  <td className="text-center py-4 px-1">
                    {comparison.monarch ? (
                      <CheckCircle className="h-5 w-5 text-green-500 mx-auto" />
                    ) : (
                      <div className="w-5 h-5 border-2 border-muted-foreground/30 rounded-full mx-auto" />
                    )}
                  </td>
                  <td className="text-center py-4 px-1">
                    {comparison.mint ? (
                      <CheckCircle className="h-5 w-5 text-green-500 mx-auto" />
                    ) : (
                      <div className="w-5 h-5 border-2 border-muted-foreground/30 rounded-full mx-auto" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Call to Action */}
      <div className="text-center mt-12">
        <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-6 py-3">
          <Lock className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-primary">
            Enterprise-grade features with consumer-friendly pricing
          </span>
        </div>
      </div>
    </div>
    </section>
  )
}