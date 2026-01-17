"use client"

import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RetirementMetricsDashboard } from "@/components/retirement-metrics-dashboard"
import { PersonalizedAdviceSection } from "@/components/personalized-advice-section"
import { RetirementCalculator } from "@/components/retirement-calculator"
import { AdvicePage } from "@/components/pages/advice-page"
import { Target, BookOpen, TrendingUp, Calculator } from "lucide-react"

export default function AdviceRoute() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted to-background">
      <div className="container mx-auto px-4 py-8">
        <div className="rounded-[34px] border border-border/50 bg-card/90 shadow-[0_30px_120px_-60px_rgba(0,0,0,0.8)] backdrop-blur-xl px-6 py-10 sm:px-10 lg:px-14">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Financial Independence Hub
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Your comprehensive guide to achieving early retirement and financial freedom.
            Track your progress, get personalized advice, and access educational resources.
          </p>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="metrics" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="metrics" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Your Progress
            </TabsTrigger>
            <TabsTrigger value="calculator" className="flex items-center gap-2">
              <Calculator className="h-4 w-4" />
              Calculator
            </TabsTrigger>
            <TabsTrigger value="advice" className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              Personalized Advice
            </TabsTrigger>
            <TabsTrigger value="resources" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Learning Resources
            </TabsTrigger>
          </TabsList>

          <TabsContent value="metrics" className="space-y-6">
            <RetirementMetricsDashboard />
          </TabsContent>

          <TabsContent value="calculator" className="space-y-6">
            <RetirementCalculator />
          </TabsContent>

          <TabsContent value="advice" className="space-y-6">
            <PersonalizedAdviceSection />
          </TabsContent>

          <TabsContent value="resources" className="space-y-6">
            <AdvicePage />
          </TabsContent>
        </Tabs>

        {/* Quick Stats Footer */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">$2.2M</div>
                <div className="text-sm text-muted-foreground">Early Retirement Target</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">25x</div>
                <div className="text-sm text-muted-foreground">Annual Expenses (FIRE Number)</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">20%</div>
                <div className="text-sm text-muted-foreground">Target Savings Rate</div>
              </div>
            </CardContent>
          </Card>
        </div>
        </div>
      </div>
    </div>
  )
}

