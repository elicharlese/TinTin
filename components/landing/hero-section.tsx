"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import AuthModal from "@/components/auth-modal"

export default function HeroSection() {
  const [isClient, setIsClient] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setIsClient(true)
  }, [])

  const handleDemoAccess = () => {
    if (isClient) {
      // For demo purposes, redirect to app
      router.push("/app")
    }
  }

  return (
    <div className="container mx-auto px-4 py-12 flex flex-col items-center text-center">
      <div className="animate-float inline-flex items-center gap-2 rounded-full bg-muted px-4 py-1.5 text-sm font-medium mb-6">
        <span className="text-primary">✨ New Feature</span>
        <span className="text-muted-foreground">AI-Powered Financial Insights</span>
      </div>

      <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
        Take Control of Your <span className="text-primary">Financial Future</span>
      </h1>

      <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-8">
        TinTin helps you track expenses, manage budgets, and reach your financial goals with powerful tools and
        beautiful visualizations.
      </p>

      <div className="flex flex-col sm:flex-row gap-4 mb-10">
        <AuthModal>
          <Button
            size="lg"
            className="text-lg px-8 py-6 rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
          >
            Get Started <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </AuthModal>

        <Button variant="outline" size="lg" className="text-lg px-8 py-6 rounded-xl" onClick={handleDemoAccess}>
          Try Demo
        </Button>
      </div>

      <div className="relative">
        <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-primary to-primary-foreground/20 opacity-70 blur-xl"></div>
        <div className="relative rounded-2xl border bg-card p-1 shadow-xl">
          <img
            src="/placeholder.svg?height=500&width=1000"
            alt="TinTin Dashboard Preview"
            className="rounded-xl shadow-lg w-full max-w-4xl"
          />
        </div>
      </div>
    </div>
  )
}
