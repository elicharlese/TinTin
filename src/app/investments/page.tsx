import React from "react"
import { LandingNav } from "@/components/landing/landing-nav"
import LandingFooter from "@/components/landing/landing-footer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { TrendingUp, BarChart3, PieChart, Target, Shield, Zap, Eye, DollarSign, CheckCircle } from "lucide-react"

export default function InvestmentsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/80 font-quicksand">
      <LandingNav />
      <main className="mx-auto max-w-6xl px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">
            Investments
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-6">
            Smart Investment Tracking
            <span className="text-primary block">Grow Your Wealth</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Monitor your investment portfolio with advanced analytics, performance tracking,
            and insights to help you make informed decisions and maximize returns.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              asChild
              size="lg"
              className="rounded-full px-10 py-6 text-base shadow-lg shadow-primary/30 transition-all hover:-translate-y-0.5"
            >
              <Link href="/dashboard/investments">Track Investments</Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              asChild
              className="rounded-full px-10 py-6 text-base border-primary/40 text-primary hover:bg-primary/10"
            >
              <Link href="/overview">Explore Features</Link>
            </Button>
          </div>
        </div>

        {/* Core Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          <Card className="border-border/60 bg-card/80 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:-translate-y-1 cursor-pointer">
            <CardHeader>
              <BarChart3 className="h-8 w-8 text-primary mb-2 transition-transform duration-300 hover:rotate-12" />
              <CardTitle>Portfolio Analytics</CardTitle>
              <CardDescription>
                Comprehensive performance tracking and analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Real-time valuations
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Performance metrics
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Risk assessment
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-border/60 bg-card/80 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:-translate-y-1 cursor-pointer">
            <CardHeader>
              <PieChart className="h-8 w-8 text-primary mb-2 transition-transform duration-300 hover:rotate-12" />
              <CardTitle>Asset Allocation</CardTitle>
              <CardDescription>
                Visualize and optimize your investment mix
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Diversification analysis
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Sector breakdowns
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Rebalancing alerts
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-border/60 bg-card/80 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:-translate-y-1 cursor-pointer">
            <CardHeader>
              <TrendingUp className="h-8 w-8 text-primary mb-2 transition-transform duration-300 hover:rotate-12" />
              <CardTitle>Market Insights</CardTitle>
              <CardDescription>
                Stay informed with market trends and data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Market news
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Trend analysis
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Economic indicators
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-border/60 bg-card/80 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:-translate-y-1 cursor-pointer">
            <CardHeader>
              <Target className="h-8 w-8 text-primary mb-2 transition-transform duration-300 hover:rotate-12" />
              <CardTitle>Goal Tracking</CardTitle>
              <CardDescription>
                Align investments with your financial objectives
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Retirement planning
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Education funds
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Major purchases
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-border/60 bg-card/80 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:-translate-y-1 cursor-pointer">
            <CardHeader>
              <Shield className="h-8 w-8 text-primary mb-2 transition-transform duration-300 hover:rotate-12" />
              <CardTitle>Risk Management</CardTitle>
              <CardDescription>
                Monitor and manage investment risk levels
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Volatility tracking
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Risk alerts
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Diversification checks
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-border/60 bg-card/80 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:-translate-y-1 cursor-pointer">
            <CardHeader>
              <Zap className="h-8 w-8 text-primary mb-2 transition-transform duration-300 hover:rotate-12" />
              <CardTitle>Automated Updates</CardTitle>
              <CardDescription>
                Real-time portfolio updates and notifications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Live price feeds
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Transaction sync
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Custom alerts
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Asset Types */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">Supported Asset Types</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-border/60 bg-card/80 text-center transition-all duration-300 hover:scale-105 hover:shadow-xl hover:-translate-y-1 cursor-pointer">
              <CardHeader>
                <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Stocks</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Track individual stocks, ETFs, and mutual funds with detailed performance metrics.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-card/80 text-center transition-all duration-300 hover:scale-105 hover:shadow-xl hover:-translate-y-1 cursor-pointer">
              <CardHeader>
                <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <DollarSign className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Crypto</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Monitor cryptocurrency holdings across multiple wallets and exchanges.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-card/80 text-center transition-all duration-300 hover:scale-105 hover:shadow-xl hover:-translate-y-1 cursor-pointer">
              <CardHeader>
                <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <Eye className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Real Estate</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Track property values, rental income, and real estate investment performance.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-card/80 text-center transition-all duration-300 hover:scale-105 hover:shadow-xl hover:-translate-y-1 cursor-pointer">
              <CardHeader>
                <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <BarChart3 className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Bonds & CDs</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Monitor fixed income investments and certificate of deposit maturities.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Benefits */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">Why Track Investments?</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="border-border/60 bg-card/80 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:-translate-y-1 cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5 text-primary" />
                  Informed Decisions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Make data-driven investment choices with comprehensive analytics and market insights
                  that help you understand performance and risk factors.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-card/80 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:-translate-y-1 cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" />
                  Goal Achievement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Align your investment strategy with specific financial goals, whether it&apos;s retirement,
                  education funding, or building wealth for future generations.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-card/80 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:-translate-y-1 cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  Risk Awareness
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Maintain appropriate risk levels through diversification monitoring and alerts
                  that help you avoid concentrated positions and market volatility.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-card/80 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:-translate-y-1 cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Performance Optimization
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Identify underperforming assets and opportunities for rebalancing to maximize
                  returns and minimize costs across your investment portfolio.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">Start Investing Smarter</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Take control of your investment portfolio with advanced tracking and analytics.
            Make informed decisions and watch your wealth grow.
          </p>
          <Button asChild size="lg">
            <Link href="/dashboard/investments">Track Your Portfolio</Link>
          </Button>
        </div>
      </main>
      <LandingFooter />
    </div>
  )
}