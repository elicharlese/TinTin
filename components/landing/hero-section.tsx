"use client"

import Image from "next/image"
import Link from "next/link"
import type React from "react"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

export default function HeroSection() {
  return (
    <section className="container mx-auto px-4 py-16 md:py-24 flex flex-col items-center text-center">
      <div className="animate-float inline-flex items-center gap-2 rounded-full bg-muted px-4 py-1.5 text-sm font-medium mb-8">
        <span className="text-primary">✨ New Feature</span>
        <span className="text-muted-foreground">AI-Powered Financial Insights</span>
      </div>

      <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 max-w-4xl">
        Take Control of Your <span className="text-primary">Financial Future</span>
      </h1>

      <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10 leading-relaxed">
        TinTin helps you track expenses, manage budgets, and reach your financial goals with powerful tools and
        beautiful visualizations.
      </p>

      <div className="flex flex-col sm:flex-row gap-4 mb-16">
        <Button
          asChild
          size="lg"
          className="text-lg px-8 py-6 rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
        >
          <Link href="/app">
            Get Started <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          size="lg"
          className="text-lg px-8 py-6 rounded-xl border border-border/60 bg-card/60 text-foreground transition-all duration-300 hover:border-primary/70 hover:bg-primary/5 hover:text-primary hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/20 focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <Link href="/features">View Features</Link>
        </Button>
      </div>

      <div className="relative w-full max-w-4xl mx-auto">
        <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-primary/25 to-primary-foreground/10 opacity-60 blur-2xl"></div>
        <div className="relative rounded-3xl border bg-card/80 backdrop-blur-sm p-2 shadow-2xl">
          <Image
            src="/placeholder.svg?height=420&width=960"
            alt="TinTin Dashboard Preview"
            className="rounded-2xl shadow-lg w-full h-auto"
            width={960}
            height={420}
            priority
          />
        </div>
      </div>
    </section>
  )
}
