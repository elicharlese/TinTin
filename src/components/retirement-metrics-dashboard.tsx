"use client"

import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Target,
  TrendingUp,
  Sprout,
  Calendar,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Calculator
} from "lucide-react"
import { useFinancialMetrics, useRetirementMetrics } from "@/hooks/use-financial-metrics"

export function RetirementMetricsDashboard() {
  const financialMetrics = useFinancialMetrics()
  const retirementMetrics = useRetirementMetrics()

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ahead': return 'text-green-600 bg-green-50 border-green-200'
      case 'behind': return 'text-red-600 bg-red-50 border-red-200'
      default: return 'text-blue-600 bg-blue-50 border-blue-200'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ahead': return <CheckCircle className="h-4 w-4" />
      case 'behind': return <AlertTriangle className="h-4 w-4" />
      default: return <TrendingUp className="h-4 w-4" />
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`
  }

  return (
    <div className="space-y-6">
      {/* Status Overview */}
      <Card className="shadow-none">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Early Retirement Progress
              </CardTitle>
              <CardDescription>
                Your journey to $2.2M retirement savings
              </CardDescription>
            </div>
            <Badge className={`flex items-center gap-1 ${getStatusColor(retirementMetrics.status)}`}>
              {getStatusIcon(retirementMetrics.status)}
              {retirementMetrics.status === 'ahead' ? 'Ahead of Schedule' :
               retirementMetrics.status === 'behind' ? 'Needs Attention' : 'On Track'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Progress to $2.2M</span>
                <span>{formatPercentage(retirementMetrics.progressPercentage)}</span>
              </div>
              <Progress value={retirementMetrics.progressPercentage} className="h-3" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-primary">
                  {formatCurrency(retirementMetrics.currentSavings)}
                </div>
                <div className="text-sm text-muted-foreground">Current Savings</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(financialMetrics.monthlySavings)}
                </div>
                <div className="text-sm text-muted-foreground">Monthly Savings</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {retirementMetrics.yearsToRetirement === 999 ? '∞' : Math.round(retirementMetrics.yearsToRetirement)}
                </div>
                <div className="text-sm text-muted-foreground">Years to Go</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {formatPercentage(financialMetrics.savingsRate)}
                </div>
                <div className="text-sm text-muted-foreground">Savings Rate</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Financial Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Monthly Income</span>
              <span className="font-semibold">{formatCurrency(financialMetrics.monthlyIncome)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Monthly Expenses</span>
              <span className="font-semibold">{formatCurrency(financialMetrics.monthlyExpenses)}</span>
            </div>
            <div className="flex justify-between border-t pt-2">
              <span className="font-medium">Net Savings</span>
              <span className={`font-semibold ${financialMetrics.monthlySavings >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(financialMetrics.monthlySavings)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sprout className="h-5 w-5" />
              GRASS Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-muted-foreground">GRASS Number (25x expenses)</span>
              <span className="font-semibold">{formatCurrency(retirementMetrics.grassNumber)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Annual Expenses</span>
              <span className="font-semibold">{formatCurrency(financialMetrics.monthlyExpenses * 12)}</span>
            </div>
            <div className="flex justify-between border-t pt-2">
              <span className="font-medium">Distance to GRASS</span>
              <span className={`font-semibold ${retirementMetrics.grassNumber - retirementMetrics.currentSavings <= 0 ? 'text-green-600' : 'text-orange-600'}`}>
                {formatCurrency(Math.max(0, retirementMetrics.grassNumber - retirementMetrics.currentSavings))}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Items */}
      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Next Steps
          </CardTitle>
          <CardDescription>
            Personalized recommendations based on your current progress
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {financialMetrics.monthlySavings <= 0 && (
              <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                <div>
                  <p className="font-medium text-red-800">Increase Savings Rate</p>
                  <p className="text-sm text-red-700">
                    You&apos;re currently spending more than you earn. Focus on reducing expenses or increasing income.
                  </p>
                </div>
              </div>
            )}

            {financialMetrics.savingsRate < 20 && financialMetrics.monthlySavings > 0 && (
              <div className="flex items-start gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <TrendingUp className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <p className="font-medium text-yellow-800">Boost Savings to 20%+</p>
                  <p className="text-sm text-yellow-700">
                    Aim for saving at least 20% of your income to reach early retirement faster.
                  </p>
                </div>
              </div>
            )}

            {retirementMetrics.yearsToRetirement > 30 && (
              <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <Calculator className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium text-blue-800">Review Your Plan</p>
                  <p className="text-sm text-blue-700">
                    Consider increasing contributions, reducing expenses, or exploring additional income streams.
                  </p>
                </div>
              </div>
            )}

            {retirementMetrics.status === 'ahead' && (
              <div className="flex items-start gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium text-green-800">Excellent Progress!</p>
                  <p className="text-sm text-green-700">
                    You&apos;re on track for early retirement. Consider advanced strategies like tax optimization.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 flex gap-3">
            <Button variant="outline" className="flex-1">
              <Calculator className="h-4 w-4 mr-2" />
              Retirement Calculator
            </Button>
            <Button className="flex-1">
              <Target className="h-4 w-4 mr-2" />
              Set Savings Goal
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}