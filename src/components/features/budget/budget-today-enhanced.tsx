"use client"

import React, { useMemo } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Plus,
  TrendingUp,
  TrendingDown,
  DollarSign,
  CreditCard,
  PiggyBank,
  AlertTriangle,
  Clock,
} from "lucide-react"
import { format } from "date-fns"
import { useBudgetStore } from "@/hooks/use-budget-store"

export function BudgetTodayEnhanced() {
  const { transactions, budgets, budgetPeriods } = useBudgetStore()
  const todayKey = useMemo(() => new Date().toDateString(), [])

  const todaysTransactions = useMemo(() => {
    return transactions
      .filter((tx) => tx.date && new Date(tx.date).toDateString() === todayKey)
      .sort((a, b) => new Date(b.date!).getTime() - new Date(a.date!).getTime())
  }, [transactions, todayKey])

  const activePeriod = useMemo(() => budgetPeriods.find((period) => period.isActive), [budgetPeriods])
  const budgetAllocated = useMemo(() => {
    if (!activePeriod) return 0
    return budgets
      .filter((budget) => budget.periodId === activePeriod.id)
      .reduce((sum, budget) => sum + Math.max(budget.amount, 0), 0)
  }, [activePeriod, budgets])

  const totalIncome = useMemo(
    () => todaysTransactions.filter((tx) => tx.amount > 0).reduce((sum, tx) => sum + tx.amount, 0),
    [todaysTransactions],
  )

  const totalExpenses = useMemo(
    () => todaysTransactions.filter((tx) => tx.amount < 0).reduce((sum, tx) => sum + Math.abs(tx.amount), 0),
    [todaysTransactions],
  )

  const remainingBudget = Math.max(budgetAllocated - totalExpenses, 0)
  const spentPercentage = budgetAllocated > 0 ? (totalExpenses / budgetAllocated) * 100 : 0
  const remainingPercentage = budgetAllocated > 0 ? (remainingBudget / budgetAllocated) * 100 : 0
  const netAmount = totalIncome - totalExpenses

  return (
    <div className="space-y-6">
      {/* Header with refresh */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Today&rsquo;s Budget</h3>
          <p className="text-sm text-muted-foreground">
            {format(new Date(), "EEEE, MMMM d, yyyy")}
          </p>
        </div>
        <Button asChild size="sm" variant="default" className="shadow-lg shadow-primary/20">
          <Link href="/transactions">
            <Plus className="h-4 w-4 mr-2" />
            Add Transaction
          </Link>
        </Button>
      </div>

      {/* Budget Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20 border-blue-200 dark:border-blue-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-blue-600" />
              Budget Allocated
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">
              ${budgetAllocated.toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950/20 dark:to-red-900/20 border-red-200 dark:border-red-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-red-600" />
              Spent Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700 dark:text-red-300">
              ${totalExpenses.toFixed(2)}
            </div>
            <div className="text-xs text-muted-foreground">
              {spentPercentage.toFixed(1)}% of budget
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20 border-green-200 dark:border-green-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <PiggyBank className="h-4 w-4 text-green-600" />
              Remaining
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700 dark:text-green-300">
              ${remainingBudget.toFixed(2)}
            </div>
            <div className="text-xs text-muted-foreground">
              {remainingPercentage.toFixed(1)}% remaining
            </div>
          </CardContent>
        </Card>

        <Card className={`bg-gradient-to-br ${netAmount >= 0 ? 'from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20 border-green-200 dark:border-green-800' : 'from-red-50 to-red-100 dark:from-red-950/20 dark:to-red-900/20 border-red-200 dark:border-red-800'}`}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              {netAmount >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-600" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-600" />
              )}
              Net Amount
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netAmount >= 0 ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
              ${Math.abs(netAmount).toFixed(2)}
            </div>
            <div className="text-xs text-muted-foreground">
              {netAmount >= 0 ? 'Positive' : 'Negative'} balance
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progress Bar */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Daily Budget Progress</CardTitle>
          <CardDescription>
            ${totalExpenses.toFixed(2)} spent of ${budgetAllocated.toFixed(2)} allocated
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Progress
              value={spentPercentage}
              className="h-3"
              // Custom styling based on theme
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>0%</span>
              <span className={spentPercentage > 80 ? 'text-red-600 font-medium' : ''}>
                {spentPercentage.toFixed(1)}%
              </span>
              <span>100%</span>
            </div>
            {spentPercentage > 80 && (
              <div className="flex items-center gap-2 text-sm text-red-600">
                <AlertTriangle className="h-4 w-4" />
                <span>Approaching budget limit</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Transactions List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Today&rsquo;s Transactions</CardTitle>
                <CardDescription>
                  {todaysTransactions.length} transactions • Last updated {format(new Date(), "HH:mm")}
                </CardDescription>
              </div>
              <Button asChild size="sm" variant="default" className="shadow-lg shadow-primary/20">
                <Link href="/transactions">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Transaction
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-80">
              <div className="space-y-3">
                {todaysTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="font-medium">{transaction.description || "Transaction"}</div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Badge variant="secondary" className="text-xs">
                          {transaction.categoryId}
                        </Badge>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {format(new Date(transaction.date!), "HH:mm")}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-red-600">
                        {transaction.amount < 0 ? `-$${Math.abs(transaction.amount).toFixed(2)}` : `+$${transaction.amount.toFixed(2)}`}
                      </div>
                    </div>
                  </div>
                ))}
                {todaysTransactions.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <CreditCard className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No transactions today</p>
                    <p className="text-sm">Add new activity from the Transactions page</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Summary & Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Daily Summary</CardTitle>
            <CardDescription>Income, expenses, and budget insights</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Income vs Expenses */}
            <div className="space-y-3">
              <h4 className="font-medium">Income vs Expenses</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800">
                  <div className="text-2xl font-bold text-green-700 dark:text-green-300">
                    ${totalIncome.toFixed(2)}
                  </div>
                  <div className="text-sm text-muted-foreground">Income</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800">
                  <div className="text-2xl font-bold text-red-700 dark:text-red-300">
                    ${totalExpenses.toFixed(2)}
                  </div>
                  <div className="text-sm text-muted-foreground">Expenses</div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Budget Status */}
            <div className="space-y-3">
              <h4 className="font-medium">Budget Status</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Budget Utilization</span>
                  <span className={spentPercentage > 90 ? 'text-red-600 font-medium' : ''}>
                    {spentPercentage.toFixed(1)}%
                  </span>
                </div>
                <Progress value={spentPercentage} className="h-2" />

                <div className="flex justify-between text-sm">
                  <span>Remaining Budget</span>
                  <span className="font-medium">${remainingBudget.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span>Daily Average (so far)</span>
                  <span className="font-medium">
                    ${(totalExpenses / Math.max(1, new Date().getHours())).toFixed(2)}/hour
                  </span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Insights */}
            <div className="space-y-2 text-sm">
              {spentPercentage < 50 && (
                <div className="flex items-start gap-2 text-green-700 dark:text-green-300">
                  <span>Great job staying under budget! You have ${remainingBudget.toFixed(2)} left today.</span>
                </div>
              )}
              {spentPercentage >= 80 && spentPercentage < 100 && (
                <div className="flex items-start gap-2 text-yellow-700 dark:text-yellow-300">
                  <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span>You&rsquo;re close to exceeding your budget. Consider postponing non-essential purchases.</span>
                </div>
              )}
              {spentPercentage >= 100 && (
                <div className="flex items-start gap-2 text-red-700 dark:text-red-300">
                  <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span>You&rsquo;ve exceeded your budget today. Review transactions to find areas to cut back.</span>
                </div>
              )}
              {todaysTransactions.length === 0 && (
                <p className="text-muted-foreground">No activity logged yet. Add a transaction to start tracking today&rsquo;s spending.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}