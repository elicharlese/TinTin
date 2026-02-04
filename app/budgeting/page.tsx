"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Plus, TrendingUp, TrendingDown, AlertTriangle, Target } from "lucide-react"

const budgets = [
  {
    category: "Groceries",
    budgeted: 500,
    spent: 342.50,
    remaining: 157.50,
    trend: "down",
    icon: "🛒"
  },
  {
    category: "Transportation",
    budgeted: 200,
    spent: 185.00,
    remaining: 15.00,
    trend: "up",
    icon: "🚗"
  },
  {
    category: "Entertainment",
    budgeted: 150,
    spent: 178.25,
    remaining: -28.25,
    trend: "up",
    icon: "🎮"
  },
  {
    category: "Utilities",
    budgeted: 300,
    spent: 267.80,
    remaining: 32.20,
    trend: "stable",
    icon: "💡"
  },
  {
    category: "Healthcare",
    budgeted: 100,
    spent: 45.00,
    remaining: 55.00,
    trend: "down",
    icon: "🏥"
  },
  {
    category: "Dining Out",
    budgeted: 250,
    spent: 312.75,
    remaining: -62.75,
    trend: "up",
    icon: "🍽️"
  }
]

export default function BudgetingPage() {
  const totalBudgeted = budgets.reduce((sum, budget) => sum + budget.budgeted, 0)
  const totalSpent = budgets.reduce((sum, budget) => sum + budget.spent, 0)
  const totalRemaining = totalBudgeted - totalSpent
  const percentageUsed = (totalSpent / totalBudgeted) * 100

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Budget Management</h1>
        <p className="text-muted-foreground">Track and manage your monthly budget effectively</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalBudgeted.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Monthly allocation</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalSpent.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">{percentageUsed.toFixed(1)}% of budget</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Remaining</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalRemaining < 0 ? 'text-red-600' : 'text-green-600'}`}>
              ${Math.abs(totalRemaining).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              {totalRemaining < 0 ? 'Over budget' : 'Available'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">2</div>
            <p className="text-xs text-muted-foreground">Categories over budget</p>
          </CardContent>
        </Card>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Budget Overview</h2>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Budget
          </Button>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Overall Progress</span>
                <span>{percentageUsed.toFixed(1)}%</span>
              </div>
              <Progress value={percentageUsed} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {budgets.map((budget, index) => {
          const percentageUsed = (budget.spent / budget.budgeted) * 100
          const isOverBudget = budget.remaining < 0
          
          return (
            <Card key={index} className={isOverBudget ? 'border-red-200' : ''}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{budget.icon}</span>
                    <CardTitle className="text-lg">{budget.category}</CardTitle>
                  </div>
                  {isOverBudget && (
                    <Badge variant="destructive" className="text-xs">
                      Over Budget
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Budget Used</span>
                      <span>{percentageUsed.toFixed(1)}%</span>
                    </div>
                    <Progress 
                      value={Math.min(percentageUsed, 100)} 
                      className={`h-2 ${isOverBudget ? 'bg-red-100' : ''}`}
                    />
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Budgeted:</span>
                      <span>${budget.budgeted.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Spent:</span>
                      <span>${budget.spent.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span className="text-muted-foreground">Remaining:</span>
                      <span className={isOverBudget ? 'text-red-600' : 'text-green-600'}>
                        {isOverBudget ? '-' : '+'}${Math.abs(budget.remaining).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {budget.trend === 'up' && <TrendingUp className="h-3 w-3 text-red-500" />}
                    {budget.trend === 'down' && <TrendingDown className="h-3 w-3 text-green-500" />}
                    {budget.trend === 'stable' && <div className="w-3 h-3 rounded-full bg-gray-400" />}
                    <span>
                      {budget.trend === 'up' ? 'Spending increasing' :
                       budget.trend === 'down' ? 'Spending decreasing' : 'Stable spending'}
                    </span>
                  </div>

                  <Button variant="outline" size="sm" className="w-full">
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
