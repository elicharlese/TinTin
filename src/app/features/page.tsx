import React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Users, PiggyBank, Target, History, Move, Smartphone, Monitor, Bell } from "lucide-react"
import { LandingNav } from "@/components/landing/landing-nav"
import LandingFooter from "@/components/landing/landing-footer"

export const dynamic = "force-dynamic"

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/80 flex flex-col text-white">
      <LandingNav className="sticky top-0 z-40 border-b border-white/10 bg-background/80 backdrop-blur-xl text-white" />
      <main className="flex-1">
        <section className="container mx-auto px-4 py-16 md:py-24 space-y-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Everything you need to master your finances</h1>
            <p className="text-lg text-white/70 max-w-2xl mx-auto mb-8">
              Powerful tools designed to give you complete control over your financial future
            </p>
            <Button
              asChild
              size="lg"
              className="text-lg px-8 py-6 rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
            >
              <Link href="/app">
                <span className="inline-flex items-center gap-2 text-white">
                  Get Started
                  <ArrowRight className="h-5 w-5 text-white" />
                </span>
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <FeatureCard
            icon={<Users className="h-10 w-10 text-primary" />}
            title="Family Member Management"
            description="Add and organize family members with detailed profiles, relationships, and financial roles. Perfect for shared household budgeting."
          />

          <FeatureCard
            icon={<PiggyBank className="h-10 w-10 text-primary" />}
            title="Shared Budgeting"
            description="Create collaborative budgets that family members can contribute to and track together. Set spending limits and monitor progress as a team."
          />

          <FeatureCard
            icon={<Target className="h-10 w-10 text-primary" />}
            title="Goal Tracking"
            description="Set and track financial goals for individuals or the whole family. Visualize progress with interactive charts and milestone celebrations."
          />

          <FeatureCard
            icon={<History className="h-10 w-10 text-primary" />}
            title="Transaction History"
            description="Complete transaction history with advanced filtering, search, and categorization. Export data and analyze spending patterns over time."
          />

          <FeatureCard
            icon={<Move className="h-10 w-10 text-primary" />}
            title="Drag-and-Drop Organization"
            description="Intuitively organize transactions, budgets, and family members with smooth drag-and-drop functionality powered by modern libraries."
          />

          <FeatureCard
            icon={<Smartphone className="h-10 w-10 text-primary" />}
            title="Mobile & Desktop Apps"
            description="Access your finances anywhere with native mobile apps and desktop applications. Coming soon - sign up for notifications!"
          />
          </div>

          {/* Downloads Section */}
          <div className="bg-card border rounded-xl p-8 text-center text-white">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Mobile & Desktop Apps Coming Soon</h2>
            <p className="text-white/70 mb-6 max-w-2xl mx-auto">
              Take your financial management on the go with our upcoming mobile and desktop applications.
              Get notified when they&apos;re ready to download.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-6 text-white">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-muted rounded-lg px-4 py-2">
                  <Smartphone className="h-5 w-5" />
                  <span className="text-sm font-medium">iOS & Android</span>
                </div>
                <div className="flex items-center gap-2 bg-muted rounded-lg px-4 py-2">
                  <Monitor className="h-5 w-5" />
                  <span className="text-sm font-medium">macOS & Windows</span>
                </div>
              </div>
            </div>
            <Button
              asChild
              size="lg"
              className="text-lg px-8 py-6 rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
            >
              <Link href="/downloads">
                <span className="inline-flex items-center gap-2 text-white">
                  <Bell className="h-5 w-5 text-white" />
                  Get Notified When Ready
                </span>
              </Link>
            </Button>
          </div>

          <div className="text-center text-white">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Ready to take control?</h2>
            <p className="text-white/70 mb-8 max-w-xl mx-auto">
              Join thousands of users who have transformed their financial lives with TinTin.
            </p>
            <Button
              asChild
              size="lg"
              className="text-lg px-8 py-6 rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
            >
              <Link href="/app">
                <span className="inline-flex items-center gap-2 text-white">
                  Start Your Journey
                  <ArrowRight className="h-5 w-5 text-white" />
                </span>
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
    <div className="feature-card group relative overflow-hidden bg-card/70 border border-white/10 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow text-white">
      <div className="pointer-events-none absolute right-3 top-3 h-16 w-16">
        <PixelCup className="feature-cup absolute bottom-0 right-0 h-8 w-8 opacity-0" />
        <PixelCoin className="feature-coin feature-coin-1 absolute right-0 top-0 h-6 w-6 opacity-0" />
        <PixelCoin className="feature-coin feature-coin-2 absolute right-2 top-0 h-6 w-6 opacity-0" />
        <PixelCoin className="feature-coin feature-coin-3 absolute right-4 top-0 h-6 w-6 opacity-0" />
      </div>
      <div className="mb-4 relative z-10">{icon}</div>
      <h3 className="text-xl font-semibold mb-3">{title}</h3>
      <p className="text-white/70">{description}</p>
    </div>
  )
}

const PixelCoin = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 16 16"
    className={className}
    role="presentation"
    aria-hidden="true"
    shapeRendering="crispEdges"
  >
    <rect x="2" y="2" width="12" height="12" fill="#3b7f33" />
    <rect x="4" y="4" width="8" height="8" fill="#7fc36a" />
    <rect x="6" y="6" width="4" height="4" fill="#d6f5b0" />
    <rect x="1" y="1" width="2" height="2" fill="#2c5c26" />
    <rect x="13" y="13" width="2" height="2" fill="#2c5c26" />
  </svg>
)

const PixelCup = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 16 16"
    className={className}
    role="presentation"
    aria-hidden="true"
    shapeRendering="crispEdges"
  >
    <rect x="3" y="6" width="10" height="8" fill="#0f4227" />
    <rect x="4" y="7" width="8" height="6" fill="#1f7a4d" />
    <rect x="6" y="9" width="4" height="3" fill="#0f4227" />
    <rect x="2" y="7" width="1" height="5" fill="#092417" />
    <rect x="13" y="7" width="1" height="5" fill="#092417" />
    <rect x="3" y="5" width="10" height="1" fill="#092417" />
  </svg>
)