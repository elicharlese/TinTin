"use client"

import Link from "next/link"
import type React from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import { useWalletModal } from "@solana/wallet-adapter-react-ui"

export default function HeroSection() {
  const router = useRouter()
  const { setVisible } = useWalletModal()

  return (
    <section className="container mx-auto px-4 pt-10 pb-16 md:pt-16 md:pb-24 flex flex-col items-center text-center relative overflow-hidden">
      {/* Background gradient animation */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 animate-pulse" />

      <div className="animate-float inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 px-4 py-1.5 text-sm font-medium mb-8 shadow-sm">
        <span className="text-primary">🚀 New Advanced Features</span>
        <span className="text-muted-foreground">AI-Powered Crypto & Cash Flow Analytics</span>
      </div>

      <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 max-w-5xl leading-tight">
        Master Your <span className="text-primary bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">Financial Empire</span> with Enterprise-Grade Tools
      </h1>

      <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mb-8 leading-relaxed">
        Experience seamless crypto wallet management, advanced cash flow analysis with forecasting,
        portfolio optimization, and multi-account support. Built with bank-level security and real-time
        market data integration.
      </p>

      <div className="w-full max-w-4xl mb-10">
        <div className="mx-auto w-full max-w-[680px] rounded-2xl border border-border/60 bg-card/50 p-4 backdrop-blur-sm">
          <div className="mx-auto w-full max-w-[620px]">
            <svg
              viewBox="0 0 320 160"
              className="w-full h-auto pixel-crisp"
              shapeRendering="crispEdges"
              role="img"
              aria-label="Pixelated TinTin hero animation"
            >
              <defs>
                <linearGradient id="pixel-sky" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="hsl(var(--background))" />
                  <stop offset="1" stopColor="color-mix(in srgb, hsl(var(--primary)) 10%, hsl(var(--background)))" />
                </linearGradient>
                <linearGradient id="pixel-coin" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="color-mix(in srgb, hsl(var(--primary)) 65%, white 35%)" />
                  <stop offset="1" stopColor="color-mix(in srgb, hsl(var(--primary)) 65%, black 25%)" />
                </linearGradient>
              </defs>

              <rect x="0" y="0" width="320" height="160" fill="url(#pixel-sky)" />

              <g opacity="0.35">
                <rect x="16" y="20" width="18" height="10" fill="hsl(var(--primary))" />
                <rect x="36" y="20" width="18" height="10" fill="hsl(var(--primary))" opacity="0.5" />
                <rect x="56" y="20" width="18" height="10" fill="hsl(var(--primary))" opacity="0.25" />
                <rect x="250" y="26" width="18" height="10" fill="hsl(var(--primary))" opacity="0.35" />
                <rect x="270" y="26" width="18" height="10" fill="hsl(var(--primary))" opacity="0.2" />
              </g>

              <g>
                <rect x="40" y="108" width="18" height="18" fill="url(#pixel-coin)" />
                <rect x="40" y="90" width="18" height="18" fill="url(#pixel-coin)" />
                <rect x="40" y="72" width="18" height="18" fill="url(#pixel-coin)" />

                <rect x="262" y="114" width="18" height="18" fill="url(#pixel-coin)" opacity="0.95" />
                <rect x="262" y="96" width="18" height="18" fill="url(#pixel-coin)" opacity="0.9" />
              </g>

              <g>
                <rect x="132" y="64" width="56" height="64" fill="color-mix(in srgb, hsl(var(--primary)) 16%, transparent)" />
                <rect x="132" y="64" width="56" height="10" fill="color-mix(in srgb, hsl(var(--primary)) 24%, transparent)" />
                <rect x="142" y="86" width="36" height="30" fill="color-mix(in srgb, hsl(var(--primary)) 12%, transparent)" />
                <rect x="124" y="78" width="8" height="28" fill="color-mix(in srgb, hsl(var(--primary)) 20%, transparent)" />
                <rect x="188" y="78" width="8" height="28" fill="color-mix(in srgb, hsl(var(--primary)) 20%, transparent)" />
              </g>

              <g>
                <rect x="0" y="136" width="320" height="24" fill="color-mix(in srgb, hsl(var(--primary)) 10%, hsl(var(--background)))" />
                <g>
                  <rect x="0" y="136" width="320" height="4" fill="color-mix(in srgb, hsl(var(--primary)) 26%, transparent)" />
                  <rect x="0" y="144" width="320" height="4" fill="color-mix(in srgb, hsl(var(--primary)) 18%, transparent)" />
                  <rect x="0" y="152" width="320" height="4" fill="color-mix(in srgb, hsl(var(--primary)) 12%, transparent)" />
                  <animate attributeName="opacity" values="0.65;0.95;0.65" dur="2.2s" repeatCount="indefinite" />
                  <animate attributeName="transform" values="translate(0,0);translate(12,0);translate(0,0)" dur="1.6s" repeatCount="indefinite" />
                </g>
              </g>

              <g>
                <rect x="88" y="46" width="10" height="10" fill="url(#pixel-coin)">
                  <animate attributeName="y" values="52;38;52" dur="1.8s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.2;0.7;0.2" dur="1.8s" repeatCount="indefinite" />
                </rect>
                <rect x="226" y="52" width="10" height="10" fill="url(#pixel-coin)" opacity="0.6">
                  <animate attributeName="y" values="58;44;58" dur="2.1s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.15;0.65;0.15" dur="2.1s" repeatCount="indefinite" />
                </rect>
                <rect x="206" y="40" width="10" height="10" fill="url(#pixel-coin)" opacity="0.5">
                  <animate attributeName="y" values="46;34;46" dur="1.55s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.1;0.55;0.1" dur="1.55s" repeatCount="indefinite" />
                </rect>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Key feature highlights */}
      <div className="flex flex-wrap justify-center gap-4 mb-10 text-sm">
        <div className="flex items-center gap-2 bg-card/50 rounded-full px-3 py-1 border border-border/50">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          <span className="text-muted-foreground">Real-time Crypto Prices</span>
        </div>
        <div className="flex items-center gap-2 bg-card/50 rounded-full px-3 py-1 border border-border/50">
          <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
          <span className="text-muted-foreground">Advanced Charting</span>
        </div>
        <div className="flex items-center gap-2 bg-card/50 rounded-full px-3 py-1 border border-border/50">
          <span className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></span>
          <span className="text-muted-foreground">AI Forecasting</span>
        </div>
        <div className="flex items-center gap-2 bg-card/50 rounded-full px-3 py-1 border border-border/50">
          <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
          <span className="text-muted-foreground">Multi-Account Sync</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <Button
          size="lg"
          className="pixel-button pixel-crisp text-lg px-8 py-6 rounded-lg font-mono tracking-wide shadow-lg shadow-primary/20 transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 text-white"
          onClick={() => {
            router.push("/dashboard")
            setVisible(true)
          }}
        >
          <span className="inline-flex items-center gap-2">
            Start Now
            <ArrowRight className="h-5 w-5" />
          </span>
        </Button>
        <Button
          asChild
          variant="outline"
          size="lg"
          className="text-lg px-8 py-6 rounded-xl border border-border/60 bg-card/60 text-foreground transition-all duration-300 hover:border-primary/70 hover:bg-primary/5 hover:text-primary hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/20 focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <Link
            href="/#features"
            scroll={false}
            onClick={event => {
              const target = document.getElementById("features")
              if (target) {
                event.preventDefault()
                target.scrollIntoView({ behavior: "smooth", block: "start" })
                window.history.replaceState(null, "", "#features")
              }
            }}
          >
            Explore Features
          </Link>
        </Button>
      </div>

      {/* Trust indicators */}
      <div className="mt-12 flex flex-col items-center gap-4">
        <p className="text-sm text-muted-foreground">Trusted by financial professionals worldwide</p>
        <div className="flex items-center gap-8 opacity-60">
          <div className="text-xs font-medium">Enterprise Security</div>
          <div className="text-xs font-medium">Real-time Sync</div>
          <div className="text-xs font-medium">API Integration</div>
          <div className="text-xs font-medium">Multi-user Collaboration</div>
        </div>
      </div>
    </section>
  )
}
