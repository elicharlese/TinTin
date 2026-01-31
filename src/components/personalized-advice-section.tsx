"use client"

import React, { useMemo, useState } from "react"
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

type LearningModule = {
  title: string
  duration: string
  outcomes: string[]
}

type LearningPath = {
  title: string
  duration: string
  pace: string
  description: string
  outcomes: string[]
  modules: LearningModule[]
}

export function PersonalizedAdviceSection() {
  const financialHealth = useFinancialMetrics()
  const [activePathIndex, setActivePathIndex] = useState(0)
  const [activeModuleIndex, setActiveModuleIndex] = useState(0)

  const learningPaths = useMemo<LearningPath[]>(() => ([
    {
      title: "Beginner GRASS Journey",
      duration: "3-6 months",
      pace: "1-2 hours/week",
      description: "Start your financial independence journey with the basics",
      outcomes: [
        "Know your GRASS number and monthly gap",
        "Create a first budget and emergency fund plan",
        "Set up simple tracking for net worth and cash flow"
      ],
      modules: [
        {
          title: "GRASS Foundations",
          duration: "Week 1",
          outcomes: [
            "Learn the Gather-Reduce-Accelerate-Secure-Simulate framework",
            "Define your early retirement vision and why"
          ]
        },
        {
          title: "Numbers That Matter",
          duration: "Weeks 2-3",
          outcomes: [
            "Calculate your GRASS number (25x annual expenses)",
            "Map income, fixed costs, and debt payments"
          ]
        },
        {
          title: "Cash Flow & Safety",
          duration: "Weeks 4-5",
          outcomes: [
            "Build a starter emergency fund target",
            "Automate transfers on payday"
          ]
        },
        {
          title: "Tracking & Momentum",
          duration: "Weeks 6-8",
          outcomes: [
            "Set up net worth tracking",
            "Run a monthly check-in ritual"
          ]
        }
      ]
    },
    {
      title: "Intermediate Investor",
      duration: "6-12 months",
      pace: "2-3 hours/week",
      description: "Build advanced investing knowledge and strategies",
      outcomes: [
        "Own a diversified, low-cost portfolio",
        "Maximize tax-advantaged accounts and savings rate",
        "Have a written investment policy statement"
      ],
      modules: [
        {
          title: "Index Investing Deep Dive",
          duration: "Weeks 1-4",
          outcomes: [
            "Compare index vs. active funds",
            "Select broad-market ETFs and expense ratios"
          ]
        },
        {
          title: "Asset Allocation & Risk",
          duration: "Weeks 5-8",
          outcomes: [
            "Choose equity/bond mix by horizon",
            "Set rebalancing rules and drift thresholds"
          ]
        },
        {
          title: "Tax-Advantaged Maximization",
          duration: "Weeks 9-10",
          outcomes: [
            "Order of operations for 401(k), IRA, HSA",
            "Capture employer match and catch-up limits"
          ]
        },
        {
          title: "Withdrawal & Guardrails",
          duration: "Weeks 11-12",
          outcomes: [
            "Draft a 4%/flex withdrawal strategy",
            "Set cash buffer and glidepath rules"
          ]
        }
      ]
    },
    {
      title: "Advanced GRASS Planning",
      duration: "12+ months",
      pace: "3-4 hours/month",
      description: "Master the strategies for early retirement",
      outcomes: [
        "Optimize taxes, healthcare, and part-time flexibility",
        "Model multiple retirement timelines and stress tests",
        "Design your ideal retirement lifestyle and spend plan"
      ],
      modules: [
        {
          title: "Savings Rate Optimization",
          duration: "Quarter 1",
          outcomes: [
            "Push savings rate with compensation design and side income",
            "Align investments to short/long-term buckets"
          ]
        },
        {
          title: "Healthcare & Risk",
          duration: "Quarter 2",
          outcomes: [
            "Compare ACA/COBRA/part-time options",
            "Plan for LTC, disability, and insurance gaps"
          ]
        },
        {
          title: "Work Optional Scenarios",
          duration: "Quarter 3",
          outcomes: [
            "Model part-time / coast-FI / mini-retirement options",
            "Evaluate geographic arbitrage and housing decisions"
          ]
        },
        {
          title: "Lifestyle & Legacy",
          duration: "Quarter 4",
          outcomes: [
            "Design your ideal day and spend blueprint",
            "Outline estate, charitable, and legacy intentions"
          ]
        }
      ]
    }
  ]), [])

  const activePath = learningPaths[activePathIndex]
  const handleSelectPath = (index: number) => {
    setActivePathIndex(index)
    setActiveModuleIndex(0)
  }

  const handleNextModule = () => {
    setActiveModuleIndex((prev) => Math.min(prev + 1, activePath.modules.length - 1))
  }

  const handlePrevModule = () => {
    setActiveModuleIndex((prev) => Math.max(prev - 1, 0))
  }

  const handleStartLearning = () => {
    setActivePathIndex(0)
    setActiveModuleIndex(0)
    const target = document.getElementById("learning-modules")
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  // Generate personalized advice based on financial health
  const adviceItems: AdviceItem[] = useMemo(() => {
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
          <div className="space-y-6">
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

            <div className="rounded-xl border border-border/50 bg-muted/20 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Target className="h-4 w-4 text-primary" />
                <h4 className="font-semibold">GRASS Method Steps</h4>
              </div>
              <ol className="list-decimal list-inside space-y-3 text-sm text-muted-foreground">
                <li>
                  <span className="font-medium text-foreground">Gather</span>: Track every expense and income source for the last 90 days to establish your baseline cash flow.
                </li>
                <li>
                  <span className="font-medium text-foreground">Reduce</span>: Cut nonessential spend by at least 10% and renegotiate recurring bills to free up savings.
                </li>
                <li>
                  <span className="font-medium text-foreground">Accelerate</span>: Raise your savings rate toward 20%+ by automating transfers on payday.
                </li>
                <li>
                  <span className="font-medium text-foreground">Secure</span>: Build a 6-month emergency fund in a high-yield account to protect your plan.
                </li>
                <li>
                  <span className="font-medium text-foreground">Simulate</span>: Model your GRASS (25x annual expenses) number monthly and adjust contributions to stay on track.
                </li>
              </ol>
            </div>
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
        <CardContent className="space-y-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {learningPaths.map((path, index) => (
                <Button
                  key={path.title}
                  variant={activePathIndex === index ? "default" : "outline"}
                  className="flex items-center gap-2 rounded-full px-4 py-2"
                  onClick={() => handleSelectPath(index)}
                >
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                    {index + 1}
                  </span>
                  <span className="text-sm font-medium">{path.title}</span>
                </Button>
              ))}
            </div>
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              <Clock className="h-4 w-4" />
              {learningPaths[activePathIndex].duration} • {learningPaths[activePathIndex].pace}
            </div>
          </div>

          {learningPaths.map((path, index) => (
            <div
              key={path.title}
              className={
                activePathIndex === index
                  ? "space-y-4 border rounded-2xl p-4 bg-card/60 shadow-sm"
                  : "hidden"
              }
            >
              <div id="learning-modules" className="grid grid-cols-1 gap-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-semibold text-primary">
                    {index + 1}
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {path.duration}
                    </div>
                    <div>{path.pace}</div>
                  </div>
                </div>
                <h4 className="font-semibold text-xl text-foreground">{path.title}</h4>
                <p className="text-sm text-muted-foreground">{path.description}</p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">You will achieve</p>
                <div className="space-y-1.5">
                  {path.outcomes.map((outcome) => (
                    <div key={outcome} className="flex items-center gap-2 text-sm">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                      {outcome}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {path.modules.map((module, moduleIndex) => (
                  <div
                    key={module.title}
                    className={
                      `rounded-xl border p-3 bg-background/40 transition-colors ${
                        moduleIndex === activeModuleIndex
                          ? "border-primary/60 shadow-sm"
                          : "border-border/60"
                      }`
                    }
                  >
                    <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                      <span className="font-semibold text-foreground">{module.title}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {module.duration}
                      </span>
                    </div>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      {module.outcomes.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <div className="mt-1 w-1.5 h-1.5 bg-primary rounded-full" />
                          <span className="text-foreground">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  size="sm"
                  className="flex-1"
                  variant="default"
                  onClick={handleStartLearning}
                >
                  Start Learning
                </Button>
                <div className="flex flex-1 gap-2">
                  <Button
                    size="sm"
                    className="flex-1"
                    variant="outline"
                    onClick={handlePrevModule}
                    disabled={activeModuleIndex === 0}
                  >
                    Previous
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1"
                    variant="outline"
                    onClick={handleNextModule}
                    disabled={activeModuleIndex === activePath.modules.length - 1}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
          ))}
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