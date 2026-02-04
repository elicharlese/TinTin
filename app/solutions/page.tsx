"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Zap, Shield, TrendingUp, Brain, Users, BarChart3 } from "lucide-react"

const solutions = [
  {
    icon: Brain,
    title: "AI-Powered Analytics",
    description: "Advanced machine learning algorithms analyze your spending patterns and provide personalized financial insights.",
    features: ["Smart categorization", "Predictive budgeting", "Anomaly detection"],
    status: "Available"
  },
  {
    icon: Shield,
    title: "Bank-Level Security",
    description: "Enterprise-grade encryption and security measures to protect your financial data.",
    features: ["256-bit encryption", "Two-factor authentication", "Regular security audits"],
    status: "Active"
  },
  {
    icon: TrendingUp,
    title: "Investment Tracking",
    description: "Monitor your investment portfolio across multiple platforms in real-time.",
    features: ["Multi-platform support", "Real-time updates", "Performance analytics"],
    status: "Coming Soon"
  },
  {
    icon: Zap,
    title: "Automated Budgeting",
    description: "Set up intelligent budgets that adapt to your spending habits and financial goals.",
    features: ["Smart budget creation", "Automatic adjustments", "Goal tracking"],
    status: "Available"
  },
  {
    icon: Users,
    title: "Family Finance",
    description: "Manage finances for your entire family with shared accounts and individual tracking.",
    features: ["Family accounts", "Individual tracking", "Shared goals"],
    status: "Beta"
  },
  {
    icon: BarChart3,
    title: "Advanced Reporting",
    description: "Comprehensive financial reports with deep insights and customizable dashboards.",
    features: ["Custom reports", "Data visualization", "Export capabilities"],
    status: "Available"
  }
]

export default function SolutionsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Our Solutions</h1>
        <p className="text-muted-foreground">Comprehensive tools to transform your financial management</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {solutions.map((solution, index) => (
          <Card key={index} className="relative overflow-hidden">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <solution.icon className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">{solution.title}</CardTitle>
                </div>
                <Badge variant={
                  solution.status === "Available" ? "default" :
                  solution.status === "Active" ? "secondary" :
                  solution.status === "Beta" ? "outline" : "destructive"
                }>
                  {solution.status}
                </Badge>
              </div>
              <CardDescription className="text-sm">
                {solution.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <h4 className="font-medium text-sm mb-2">Key Features:</h4>
                  <ul className="space-y-1">
                    {solution.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="text-sm text-muted-foreground flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
                <Button 
                  className="w-full" 
                  variant={solution.status === "Available" || solution.status === "Active" ? "default" : "outline"}
                  disabled={solution.status === "Coming Soon"}
                >
                  {solution.status === "Coming Soon" ? "Coming Soon" : 
                   solution.status === "Beta" ? "Join Beta" : "Learn More"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-12 text-center">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl">Need a Custom Solution?</CardTitle>
            <CardDescription>
              We're constantly improving our platform. Let us know what features would help you achieve your financial goals.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 justify-center">
              <Button>Request Feature</Button>
              <Button variant="outline">Contact Support</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
