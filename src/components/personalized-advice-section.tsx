"use client"

import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  BookOpen,
  TrendingUp,
  PiggyBank,
  Target,
  Lightbulb,
  ExternalLink,
  CheckCircle,
  Clock,
  DollarSign,
  Calculator
} from "lucide-react"
import { useFinancialMetrics } from "@/hooks/use-financial-metrics"

interface AdviceItem {
  id: string
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  category: 'saving' | 'investing' | 'budgeting' | 'retirement'
  actionable: boolean
  completed?: boolean
}

export function PersonalizedAdviceSection() {
  const financialHealth = useFinancialMetrics()

  // Generate personalized advice based on financial health
  const adviceItems: AdviceItem[] = React.useMemo(() => {
    const items: AdviceItem[] = []

    if (financialHealth.savingsRate < 20) {
      items.push({
        id: 'increase-savings-rate',
        title: 'Increase Your Savings Rate to 20%+',
        description: 'Aim to save at least 20% of your income for faster progress toward early retirement.',
        priority: 'high',
        category: 'saving',
        actionable: true
      })
    }

    if (!financialHealth.hasEmergencyFund) {
      items.push({
        id: 'build-emergency-fund',
        title: 'Build a 6-Month Emergency Fund',
        description: 'Save 6 months of expenses in a high-yield savings account for financial security.',
        priority: 'high',
        category: 'saving',
        actionable: true
      })
    }

    if (financialHealth.netSavings <= 0) {
      items.push({
        id: 'reduce-expenses',
        title: 'Reduce Monthly Expenses',
        description: 'Review your spending and identify areas to cut back for positive cash flow.',
        priority: 'high',
        category: 'budgeting',
        actionable: true
      })
    }

    items.push({
      id: 'maximize-retirement-accounts',
      title: 'Maximize Retirement Account Contributions',
      description: 'Contribute the maximum allowed to 401(k), IRA, or other tax-advantaged accounts.',
      priority: 'medium',
      category: 'retirement',
      actionable: true
    })

    items.push({
      id: 'diversify-investments',
      title: 'Diversify Your Investment Portfolio',
      description: 'Ensure your investments are spread across different asset classes for risk management.',
      priority: 'medium',
      category: 'investing',
      actionable: true
    })

    items.push({
      id: 'track-net-worth',
      title: 'Track Your Net Worth Monthly',
      description: 'Monitor your overall financial progress by calculating assets minus liabilities.',
      priority: 'low',
      category: 'budgeting',
      actionable: true
    })

    return items
  }, [financialHealth])

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default: return 'bg-green-100 text-green-800 border-green-200'
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'saving': return <PiggyBank className="h-4 w-4" />
      case 'investing': return <TrendingUp className="h-4 w-4" />
      case 'budgeting': return <Calculator className="h-4 w-4" />
      case 'retirement': return <Target className="h-4 w-4" />
      default: return <Lightbulb className="h-4 w-4" />
    }
  }

  const educationalResources = [
    {
      title: "The Simple Path to Wealth",
      author: "JL Collins",
      description: "A no-nonsense guide to building wealth through index investing.",
      type: "Book",
      link: "#"
    },
    {
      title: "Your Money or Your Life",
      author: "Vicki Robin",
      description: "Transform your relationship with money and achieve financial independence.",
      type: "Book",
      link: "#"
    },
    {
      title: "Mr. Money Mustache",
      author: "Pete Adeney",
      description: "Practical guide to extreme early retirement through smart spending and investing.",
      type: "Blog",
      link: "#"
    },
    {
      title: "ChooseFI Podcast",
      author: "Jonathan Mendonsa",
      description: "Interviews with people who have achieved financial independence.",
      type: "Podcast",
      link: "#"
    }
  ]

  const learningPaths = [
    {
      title: "Beginner GRASS Journey",
      description: "Start your financial independence journey with the basics",
      steps: [
        "Understand the FIRE concept",
        "Calculate your FIRE number",
        "Track your net worth",
        "Build an emergency fund"
      ],
      duration: "3-6 months"
    },
    {
      title: "Intermediate Investor",
      description: "Build advanced investing knowledge and strategies",
      steps: [
        "Learn index fund investing",
        "Understand asset allocation",
        "Maximize tax-advantaged accounts",
        "Create a withdrawal strategy"
      ],
      duration: "6-12 months"
    },
    {
      title: "Advanced GRASS Planning",
      description: "Master the strategies for early retirement",
      steps: [
        "Optimize your savings rate",
        "Plan for healthcare costs",
        "Consider part-time work options",
        "Design your ideal retirement lifestyle"
      ],
      duration: "12+ months"
    }
  ]

  return (
    <div className="space-y-6">
      {/* Personalized Advice */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            Your Personalized Action Plan
          </CardTitle>
          <CardDescription>
            Tailored recommendations based on your current financial situation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {adviceItems.slice(0, 3).map((item) => (
              <div key={item.id} className="flex items-start gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex-shrink-0 mt-1">
                  {getCategoryIcon(item.category)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-semibold">{item.title}</h4>
                    <Badge className={`text-xs ${getPriorityColor(item.priority)}`}>
                      {item.priority} priority
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{item.description}</p>
                  {item.actionable && (
                    <Button size="sm" variant="outline">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Mark as Done
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Learning Paths */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Learning Paths for Early Retirement
          </CardTitle>
          <CardDescription>
            Structured guides to build your financial knowledge step by step
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {learningPaths.map((path, index) => (
              <div key={path.title} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-semibold">
                    {index + 1}
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {path.duration}
                  </div>
                </div>
                <h4 className="font-semibold mb-2">{path.title}</h4>
                <p className="text-sm text-muted-foreground mb-3">{path.description}</p>
                <div className="space-y-1">
                  {path.steps.map((step, stepIndex) => (
                    <div key={stepIndex} className="flex items-center gap-2 text-xs">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
                      {step}
                    </div>
                  ))}
                </div>
                <Button size="sm" className="w-full mt-4" variant="outline">
                  Start Learning
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Educational Resources */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Recommended Resources
          </CardTitle>
          <CardDescription>
            Books, blogs, and podcasts to accelerate your financial education
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {educationalResources.map((resource) => (
              <div key={resource.title} className="flex items-start gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex-shrink-0">
                  <Badge variant="outline" className="text-xs">
                    {resource.type}
                  </Badge>
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-sm mb-1">{resource.title}</h4>
                  <p className="text-xs text-muted-foreground mb-1">by {resource.author}</p>
                  <p className="text-sm text-muted-foreground mb-2">{resource.description}</p>
                  <Button size="sm" variant="ghost" className="p-0 h-auto text-xs">
                    Learn More
                    <ExternalLink className="h-3 w-3 ml-1" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Progress Tracking */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Financial Goals Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Emergency Fund (6 months of expenses)</span>
                <span>{financialHealth.hasEmergencyFund ? '100%' : '0%'}</span>
              </div>
              <Progress value={financialHealth.hasEmergencyFund ? 100 : 0} className="h-2" />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Savings Rate Target (20%)</span>
                <span>{Math.min(100, financialHealth.savingsRate / 20 * 100).toFixed(0)}%</span>
              </div>
              <Progress value={Math.min(100, financialHealth.savingsRate / 20 * 100)} className="h-2" />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Monthly Savings Goal</span>
                <span>{financialHealth.netSavings > 0 ? 'Achieved' : 'In Progress'}</span>
              </div>
              <Progress value={financialHealth.netSavings > 0 ? 100 : 0} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}