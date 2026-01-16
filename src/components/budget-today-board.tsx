"use client"

import { useMemo } from "react"
import {
  addDays,
  differenceInCalendarDays,
  endOfDay,
  format,
  isWithinInterval,
  parseISO,
  startOfDay,
  subDays,
} from "date-fns"
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { BudgetPopout } from "@/components/budget-popout"
import { useBudgetStore } from "@/hooks/use-budget-store"
import { Progress } from "@/components/ui/progress"

const currency = (value: number) =>
  value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  })

type ChartPoint = {
  label: string
  target: number
  actual: number
}

type GoalPoint = {
  label: string
  goal: number
  actual?: number
}

type BudgetSummary = {
  id: string
  name: string
  color?: string
  spent: number
  amount: number
  remaining: number
  percentage: number
  isOverBudget: boolean
}

const isSameDay = (first: Date, second: Date) =>
  first.getFullYear() === second.getFullYear() &&
  first.getMonth() === second.getMonth() &&
  first.getDate() === second.getDate()

export function BudgetTodayBoard() {
  const { transactions, budgets, budgetPeriods, categories } = useBudgetStore()
  const today = startOfDay(new Date())

  const activePeriod = useMemo(() => {
    return (
      budgetPeriods.find((period) => period.isActive) || {
        id: "current-month",
        name: "Current Month",
        startDate: startOfDay(new Date()).toISOString(),
        endDate: endOfDay(new Date()).toISOString(),
        isActive: true,
      }
    )
  }, [budgetPeriods])

  const periodStart = startOfDay(new Date(activePeriod.startDate))
  const periodEnd = endOfDay(new Date(activePeriod.endDate))

  const totalBudget = useMemo(
    () => budgets.reduce((sum, budget) => sum + Math.max(0, budget.amount), 0),
    [budgets],
  )

  const periodTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const transactionDate = parseISO(transaction.date)
      return isWithinInterval(transactionDate, {
        start: parseISO(activePeriod.startDate),
        end: parseISO(activePeriod.endDate),
      })
    })
  }, [transactions, activePeriod])

  const categoryMap = useMemo(() => new Map(categories.map((category) => [category.id, category])), [categories])

  const belongsToCategory = useMemo(() => {
    return (childId: string, parentId: string) => {
      if (childId === parentId) return true
      let currentParent = categoryMap.get(childId)?.parentId ?? null
      while (currentParent) {
        if (currentParent === parentId) return true
        currentParent = categoryMap.get(currentParent)?.parentId ?? null
      }
      return false
    }
  }, [categoryMap])

  const budgetSummaries = useMemo<BudgetSummary[]>(() => {
    const activeBudgets = budgets.filter((budget) => !budget.periodId || budget.periodId === activePeriod.id)
    const summaries: BudgetSummary[] = []

    activeBudgets.forEach((budget) => {
      const category = categoryMap.get(budget.categoryId)
      if (!category) return

      const relatedTransactions = periodTransactions.filter((transaction) =>
        belongsToCategory(transaction.categoryId, category.id),
      )

      const spent = relatedTransactions
        .filter((transaction) => transaction.amount < 0)
        .reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0)

      const remaining = budget.amount - spent
      const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0

      summaries.push({
        id: budget.id,
        name: category.name,
        color: category.color,
        spent,
        amount: budget.amount,
        remaining,
        percentage,
        isOverBudget: spent > budget.amount,
      })
    })

    return summaries
  }, [activePeriod.id, belongsToCategory, budgets, categoryMap, periodTransactions])

  const daysInPeriod = Math.max(
    1,
    differenceInCalendarDays(periodEnd, periodStart) + 1,
  )
  const dailyBudget = totalBudget / daysInPeriod || 0

  const todayTransactions = useMemo(
    () =>
      transactions.filter((transaction) =>
        isSameDay(new Date(transaction.date), today),
      ),
    [transactions, today],
  )

  const spentToday = todayTransactions
    .filter((transaction) => transaction.amount < 0)
    .reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0)

  const transactionsCount = todayTransactions.length

  const periodSpentToDate = useMemo(() => {
    return transactions
      .filter((transaction) => {
        const date = new Date(transaction.date)
        return date >= periodStart && date <= endOfDay(today) && transaction.amount < 0
      })
      .reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0)
  }, [transactions, periodStart, today])

  const availableToSpend = dailyBudget - spentToday
  const excessTotal = totalBudget - periodSpentToDate

  const chartWindow = 8
  const windowStart = subDays(today, chartWindow - 1)

  const chartData = useMemo<ChartPoint[]>(() => {
    let runningBudget = 0
    let runningActual = 0

    const points: ChartPoint[] = []
    for (let index = 0; index < chartWindow; index++) {
      const currentDay = addDays(windowStart, index)
      if (currentDay < periodStart || currentDay > periodEnd) {
        continue
      }

      runningBudget += dailyBudget

      const daySpent = transactions
        .filter((transaction) =>
          isSameDay(new Date(transaction.date), currentDay),
        )
        .filter((transaction) => transaction.amount < 0)
        .reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0)

      runningActual += daySpent

      points.push({
        label: format(currentDay, "M/d"),
        target: Number(runningBudget.toFixed(2)),
        actual: Number(runningActual.toFixed(2)),
      })
    }

    return points
  }, [chartWindow, dailyBudget, periodEnd, periodStart, transactions, windowStart])

  const goalTimeline = useMemo<GoalPoint[]>(() => {
    const recent = chartData.slice(-3)
    const lastTarget = recent.length ? recent[recent.length - 1].target : 0

    const future: GoalPoint[] = Array.from({ length: 2 }).map((_, index) => {
      const label = format(addDays(today, index + 1), "M/d")
      const goal = lastTarget + dailyBudget * (index + 1)
      return {
        label,
        goal,
      }
    })

    return [...recent.map((point) => ({ label: point.label, goal: point.target, actual: point.actual })), ...future]
  }, [chartData, dailyBudget, today])

  const showEmptyState = !budgets.length && !transactions.length

  if (showEmptyState) {
    return (
      <div className="rounded-3xl border border-dashed border-border/60 bg-card/60 p-10 text-center">
        <p className="text-lg font-semibold mb-2">Set up your first budget</p>
        <p className="text-sm text-muted-foreground mb-6">
          Create a budget to unlock daily tracking, goal timelines, and personalized insights.
        </p>
        <BudgetPopout size="lg" />
      </div>
    )
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)_260px]">
      <div className="rounded-3xl border border-border/40 bg-gradient-to-b from-primary/10 via-background to-background p-6 space-y-6">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Budgeted for today</p>
          <p className="text-4xl font-semibold text-foreground">{currency(dailyBudget)}</p>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl bg-white/10 p-4 shadow-sm shadow-primary/5">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Available to spend</p>
            <p className={`text-2xl font-semibold ${availableToSpend < 0 ? "text-red-500" : "text-foreground"}`}>
              {currency(availableToSpend)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl border border-border/50 p-4">
              <p className="text-xs text-muted-foreground">Already spent</p>
              <p className="text-xl font-semibold">{currency(spentToday)}</p>
            </div>
            <div className="rounded-2xl border border-border/50 p-4">
              <p className="text-xs text-muted-foreground">Transactions</p>
              <p className="text-xl font-semibold">{transactionsCount}</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-dashed border-border/60 p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Excess in total</p>
          <p className={`text-2xl font-semibold ${excessTotal < 0 ? "text-red-500" : "text-foreground"}`}>
            {currency(excessTotal)}
          </p>
        </div>
      </div>

      <div className="rounded-3xl border border-border/60 bg-card/80 p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Today&apos;s expense trajectory</p>
            <p className="text-xl font-semibold">Actual vs goal</p>
          </div>
          <BudgetPopout size="sm" variant="secondary" className="hidden md:inline-flex" />
        </div>
        <div className="flex-1 min-h-[260px]">
          {chartData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.4} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickFormatter={(value) => `$${Math.round(value / 1000)}k`} tickLine={false} axisLine={false} fontSize={12} />
                <Tooltip
                  formatter={(value: number) => currency(value)}
                  contentStyle={{ background: "hsl(var(--background))", borderRadius: 12, border: "1px solid hsl(var(--border))" }}
                />
                <Line type="monotone" dataKey="target" stroke="hsl(var(--muted-foreground))" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="actual" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : budgetSummaries.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {budgetSummaries.map((summary: BudgetSummary) => (
                <div key={summary.id} className="rounded-2xl border border-border/60 bg-background/70 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: summary.color || "hsl(var(--primary))" }}
                      />
                      <p className="text-sm font-semibold">{summary.name}</p>
                    </div>
                    <p className={`text-sm font-medium ${summary.isOverBudget ? "text-red-500" : "text-muted-foreground"}`}>
                      {currency(summary.remaining)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Spent {currency(summary.spent)}</span>
                    <span>Budget {currency(summary.amount)}</span>
                  </div>
                  <Progress
                    value={Math.min(summary.percentage, 100)}
                    className={summary.isOverBudget ? "bg-red-200" : undefined}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
              Not enough activity to visualize yet.
            </div>
          )}
        </div>
      </div>

      <div className="rounded-3xl border border-border/60 bg-muted/20 p-6 flex flex-col gap-5">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Goal tracker</p>
          <p className="text-lg font-semibold">Upcoming checkpoints</p>
        </div>
        <div className="space-y-4">
          {goalTimeline.map((entry) => (
            <div key={entry.label} className="rounded-2xl border border-border/40 bg-background/60 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{entry.label}</p>
                  <p className="text-lg font-semibold">{currency(entry.goal)}</p>
                </div>
                <div className="text-right text-sm">
                  <p className="text-xs text-muted-foreground">Budget</p>
                  <p className="font-semibold">
                    {entry.actual !== undefined ? currency(entry.actual) : currency(dailyBudget)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <BudgetPopout size="sm" className="w-full justify-center" variant="outline" />
      </div>
    </div>
  )
}
