import React from "react"
import { LandingNav } from "@/components/landing/landing-nav"
import LandingFooter from "@/components/landing/landing-footer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Users, Building, Home, TrendingUp, Shield, Target, PiggyBank, Wallet } from "lucide-react"

export default function SolutionsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/80 font-quicksand">
      <LandingNav />
      <main className="mx-auto max-w-6xl px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">
            Solutions
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-6">
            Tailored Financial Solutions
            <span className="text-primary block">For Every Need</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Whether you're managing personal finances, coordinating family budgets, or overseeing corporate assets,
            TinTin offers specialized tools and features designed for your specific requirements.
          </p>
        </div>

        {/* Plan Solutions */}
        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          {/* Free Plan */}
          <Card className="border-border/60 bg-card/80">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Wallet className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Free Plan</CardTitle>
              <CardDescription>Perfect for individual financial management</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <TrendingUp className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Personal Finance Tracking</h4>
                    <p className="text-sm text-muted-foreground">
                      Monitor income, expenses, and savings with intuitive dashboards
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Target className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Goal Setting</h4>
                    <p className="text-sm text-muted-foreground">
                      Set and track personal financial goals with progress indicators
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Shield className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Basic Security</h4>
                    <p className="text-sm text-muted-foreground">
                      Secure access to your financial data with encryption
                    </p>
                  </div>
                </div>
              </div>
              <Button className="w-full" asChild>
                <Link href="/dashboard">Get Started Free</Link>
              </Button>
            </CardContent>
          </Card>

          {/* Family Plan */}
          <Card className="border-border/60 bg-card/80 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <Badge className="bg-primary text-primary-foreground">Most Popular</Badge>
            </div>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Family Plan</CardTitle>
              <CardDescription>Collaborative financial management for families</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Family Collaboration</h4>
                    <p className="text-sm text-muted-foreground">
                      Share budgets and goals with family members in real-time
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Home className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Property Management</h4>
                    <p className="text-sm text-muted-foreground">
                      Track home values, mortgages, and property-related expenses
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <PiggyBank className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Joint Budgeting</h4>
                    <p className="text-sm text-muted-foreground">
                      Create and manage shared budgets for household expenses
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Target className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Family Goals</h4>
                    <p className="text-sm text-muted-foreground">
                      Set collective financial objectives like vacations or education funds
                    </p>
                  </div>
                </div>
              </div>
              <Button className="w-full" asChild>
                <Link href="/dashboard">Start Family Plan</Link>
              </Button>
            </CardContent>
          </Card>

          {/* Corporate Plan */}
          <Card className="border-border/60 bg-card/80 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:-translate-y-1 cursor-pointer">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Building className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Corporate Plan</CardTitle>
              <CardDescription>Advanced tools for business financial management</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Building className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Business Asset Tracking</h4>
                    <p className="text-sm text-muted-foreground">
                      Manage corporate properties, investments, and assets
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <TrendingUp className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Investment Portfolio</h4>
                    <p className="text-sm text-muted-foreground">
                      Advanced portfolio management and performance analytics
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Team Collaboration</h4>
                    <p className="text-sm text-muted-foreground">
                      Multi-user access with role-based permissions
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Target className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Corporate Goals</h4>
                    <p className="text-sm text-muted-foreground">
                      Set and track business objectives and KPIs
                    </p>
                  </div>
                </div>
              </div>
              <Button className="w-full" variant="outline" asChild>
                <Link href="/dashboard">Contact Sales</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Use Cases Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">Real-World Applications</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="border-border/60 bg-card/80">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Home className="h-5 w-5 text-primary" />
                  Property Management
                </CardTitle>
                <CardDescription>
                  Track property values, rental income, maintenance costs, and mortgage payments
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Whether managing a family home or a portfolio of investment properties,
                  our property management tools help you monitor appreciation, expenses,
                  and rental income streams for both personal and business use.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-card/80">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Family Financial Planning
                </CardTitle>
                <CardDescription>
                  Coordinate budgets and savings goals across family members
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Create shared budgets for household expenses, track individual contributions,
                  and work together towards common financial goals like college funds,
                  vacations, or retirement planning.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-card/80">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5 text-primary" />
                  Business Operations
                </CardTitle>
                <CardDescription>
                  Streamline financial operations for small businesses and corporations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Manage business expenses, track investments, coordinate with team members,
                  and maintain detailed financial records for tax preparation and strategic planning.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-card/80">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Investment Strategy
                </CardTitle>
                <CardDescription>
                  Monitor and optimize investment portfolios across different asset classes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Track stocks, bonds, crypto, and real estate investments with detailed
                  analytics, performance metrics, and risk assessment tools for both
                  personal and institutional investors.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">Find Your Perfect Solution</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Choose the plan that best fits your financial management needs and start building a stronger financial future.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg">
              <Link href="/dashboard">Try Free Plan</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/overview">Explore Features</Link>
            </Button>
          </div>
        </div>
      </main>
      <LandingFooter />
    </div>
  )
}