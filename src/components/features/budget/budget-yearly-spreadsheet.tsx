"use client"

import React, { useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Download,
  Upload,
  TrendingUp,
  TrendingDown,
  Target,
  DollarSign,
  BarChart3,
  Info,
  Calendar,
  Goal
} from "lucide-react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  ComposedChart,
  Area,
  AreaChart
} from "recharts"
import { useBudgetStore } from "@/hooks/use-budget-store"
import { useGoalsStore } from "@/hooks/use-goals-store"

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const

export function BudgetYearlySpreadsheet() {
  const { transactions, categories, monthlyBudgetAllocations } = useBudgetStore()
  const { goals } = useGoalsStore()
  const [selectedYear, setSelectedYear] = useState<number | null>(null)
  const [chartView, setChartView] = useState<"line" | "bar" | "area">("line")
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 6 }, (_, i) => currentYear - 5 + i)
  const focusYear = selectedYear ?? currentYear
  const focusYearKey = focusYear.toString()

  const { incomeRows, expenseRows } = useMemo(() => {
    const income = categories.filter((c) => c.type === "income" && c.parentId !== null && !c.isHidden)
    const expenses = categories.filter((c) => c.type === "expense" && c.parentId !== null && !c.isHidden)
    return { incomeRows: income, expenseRows: expenses }
  }, [categories])

  const yearlyData = useMemo(() => {
    const base = years.reduce((acc, year) => {
      acc[year] = {
        income: { total: 0 },
        expenses: { total: 0 },
        goals: { total: 0 },
        total: 0,
        goalsAchieved: 0,
        projected: 0,
      }
      return acc
    }, {} as Record<number, any>)

    const sumMap = (map: Record<string, number | undefined>) =>
      Object.values(map).reduce<number>((total, val) => total + (typeof val === "number" ? val : 0), 0)

    Object.entries(monthlyBudgetAllocations ?? {}).forEach(([yearKey, months]) => {
      const year = Number(yearKey)
      if (!base[year]) return

      Object.values(months ?? {}).forEach((entry) => {
        base[year].income.total += sumMap(entry.income)
        base[year].expenses.total += sumMap(entry.expenses)
        base[year].goals.total += sumMap(entry.goals)
      })
    })

    const categorize = (type: "income" | "expenses", rowId: string, amount: number, date: string) => {
      const year = new Date(date).getFullYear()
      if (!base[year]) return
      base[year][type][rowId] = (base[year][type][rowId] ?? 0) + amount
      base[year][type].total += amount
    }

    transactions.forEach((tx) => {
      const category = categories.find((c) => c.id === tx.categoryId)
      if (!category) return
      const amount = Math.abs(tx.amount)
      if (category.type === "income") {
        categorize("income", category.id, amount, tx.date)
      } else {
        categorize("expenses", category.id, amount, tx.date)
      }
    })

    goals.forEach((goal) => {
      const year = new Date(goal.targetDate).getFullYear()
      if (!base[year]) return
      base[year].goals[goal.id] = goal.targetAmount
      base[year].goals.total += goal.targetAmount
      if (goal.currentAmount >= goal.targetAmount) base[year].goalsAchieved += 1
    })

    years.forEach((year) => {
      base[year].total = base[year].income.total - base[year].expenses.total - base[year].goals.total
    })

    return base
  }, [monthlyBudgetAllocations, categories, goals, transactions, years])

  const monthlyBreakdown = useMemo(() => {
    const months = monthlyBudgetAllocations?.[focusYearKey] ?? {}
    const sumMap = (record?: Record<string, number>) =>
      Object.values(record ?? {}).reduce((acc, value) => acc + (Number.isFinite(value) ? (value as number) : 0), 0)

    return MONTH_LABELS.map(label => {
      const entry = months[label] ?? { income: {}, expenses: {}, goals: {}, savings: {}, total: 0 }
      const incomeTotal = sumMap(entry.income)
      const expensesTotal = sumMap(entry.expenses)
      const goalsTotal = sumMap(entry.goals)
      const savingsTotal = sumMap(entry.savings)
      const net = incomeTotal - expensesTotal - goalsTotal - savingsTotal
      return {
        month: label,
        income: incomeTotal,
        expenses: expensesTotal,
        goals: goalsTotal,
        savings: savingsTotal,
        net,
      }
    })
  }, [focusYearKey, monthlyBudgetAllocations])

  const gridTemplateColumns = useMemo(
    () => `minmax(180px, 240px) repeat(${years.length}, minmax(120px, 1fr))`,
    [years],
  )

  const monthlyGridTemplateColumns = useMemo(
    () => `minmax(180px, 240px) repeat(${MONTH_LABELS.length}, minmax(120px, 1fr))`,
    [],
  )

  // Calculate growth percentages and chart data
  const chartData = useMemo(() => {
    return years.map((year, index) => {
      const prevYear = index > 0 ? yearlyData[years[index - 1]] : null
      const incomeGrowth = prevYear ? ((yearlyData[year].income.total - prevYear.income.total) / prevYear.income.total) * 100 : 0
      const expenseGrowth = prevYear ? ((yearlyData[year].expenses.total - prevYear.expenses.total) / prevYear.expenses.total) * 100 : 0

      return {
        year: year.toString(),
        income: yearlyData[year].income.total,
        expenses: yearlyData[year].expenses.total,
        goals: yearlyData[year].goals.total,
        net: yearlyData[year].total,
        incomeGrowth,
        expenseGrowth,
        projected: yearlyData[year].projected
      }
    })
  }, [yearlyData, years])

  const exportToCSV = () => {
    const csvContent = [
      ['Year', 'Income Total', 'Expenses Total', 'Goals Total', 'Net Total', 'Goals Achieved', 'Projected'],
      ...years.map(year => [
        year,
        yearlyData[year].income.total,
        yearlyData[year].expenses.total,
        yearlyData[year].goals.total,
        yearlyData[year].total,
        yearlyData[year].goalsAchieved,
        yearlyData[year].projected || ''
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'yearly-budget.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)

  const formatPercent = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`
  }

  const getGrowthColor = (growth: number) => {
    if (growth > 5) return 'text-green-600'
    if (growth < -5) return 'text-red-600'
    return 'text-yellow-600'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Yearly Budget Spreadsheet</h3>
          <p className="text-sm text-muted-foreground">
            Historical analysis and future projections for {years[0]} - {years[years.length - 1]}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2">
            <label className="text-sm text-muted-foreground">Focus year</label>
            <select
              className="rounded-lg border border-border/50 bg-background/80 px-2 py-1 text-sm"
              value={selectedYear ? selectedYear.toString() : "all"}
              onChange={(event) => {
                const value = event.target.value
                setSelectedYear(value === "all" ? null : Number(value))
              }}
            >
              <option value="all">All years</option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
          <Button variant="outline" size="sm" onClick={exportToCSV}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-2" />
            Import Data
          </Button>
        </div>
      </div>

      {/* Yearly Spreadsheet */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Annual Budget Overview</CardTitle>
          <CardDescription>
            Track income, expenses, and goals across multiple years with growth analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="w-full" showHorizontalScrollbar>
            <div className="min-w-[1000px]">
              {/* Header Row */}
              <div
                className="grid border-b border-border/50 bg-background text-sm font-semibold"
                style={{ gridTemplateColumns }}
              >
                <div className="p-3 text-muted-foreground">Category</div>
                {years.map((year) => (
                  <div key={year} className="p-3 text-center text-muted-foreground">
                    <span className="inline-flex items-center gap-2">
                      {year}
                      {year === currentYear && (
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-foreground">
                          Current
                        </span>
                      )}
                    </span>
                  </div>
                ))}
              </div>

              {/* Income Section */}
              <div className="px-3 py-2 text-sm font-semibold text-green-700 dark:text-green-300">Income</div>
              {Object.entries(yearlyData[years[0]].income)
                .filter(([key]) => key !== "total")
                .map(([subcategory]) => (
                  <div
                    key={`income-${subcategory}`}
                    className="grid border-b border-border/30"
                    style={{ gridTemplateColumns }}
                  >
                    <div className="bg-green-50/40 p-3 text-sm capitalize text-foreground">
                      {subcategory}
                    </div>
                    {years.map((year) => (
                      <div
                        key={`${year}-income-${subcategory}`}
                        className="bg-green-50/20 p-3 text-right text-sm tabular-nums text-foreground"
                      >
                        {formatCurrency(yearlyData[year].income[subcategory])}
                      </div>
                    ))}
                  </div>
                ))}
              <div className="grid border-b border-border/50" style={{ gridTemplateColumns }}>
                <div className="bg-green-100/60 p-3 text-sm font-semibold text-foreground">Total Income</div>
                {years.map((year, index) => {
                  const prevYear = index > 0 ? yearlyData[years[index - 1]] : null
                  const growth = prevYear ? ((yearlyData[year].income.total - prevYear.income.total) / prevYear.income.total) * 100 : 0

                  return (
                    <div
                      key={`income-total-${year}`}
                      className="bg-green-100/60 p-3 text-right text-sm font-semibold tabular-nums text-foreground"
                    >
                      <div>{formatCurrency(yearlyData[year].income.total)}</div>
                      {prevYear && (
                        <div className={`text-xs ${getGrowthColor(growth)}`}>
                          {formatPercent(growth)}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Expenses Section */}
              <div className="px-3 py-2 text-sm font-semibold text-red-700 dark:text-red-300">Expenses</div>
              {Object.entries(yearlyData[years[0]].expenses)
                .filter(([key]) => key !== "total")
                .map(([subcategory]) => (
                  <div
                    key={`expenses-${subcategory}`}
                    className="grid border-b border-border/30"
                    style={{ gridTemplateColumns }}
                  >
                    <div className="bg-red-50/40 p-3 text-sm capitalize text-foreground">{subcategory}</div>
                    {years.map((year) => (
                      <div
                        key={`${year}-expenses-${subcategory}`}
                        className="bg-red-50/20 p-3 text-right text-sm tabular-nums text-foreground"
                      >
                        {formatCurrency(yearlyData[year].expenses[subcategory])}
                      </div>
                    ))}
                  </div>
                ))}
              <div className="grid border-b border-border/50" style={{ gridTemplateColumns }}>
                <div className="bg-red-100/60 p-3 text-sm font-semibold text-foreground">Total Expenses</div>
                {years.map((year, index) => {
                  const prevYear = index > 0 ? yearlyData[years[index - 1]] : null
                  const growth = prevYear ? ((yearlyData[year].expenses.total - prevYear.expenses.total) / prevYear.expenses.total) * 100 : 0

                  return (
                    <div
                      key={`expenses-total-${year}`}
                      className="bg-red-100/60 p-3 text-right text-sm font-semibold tabular-nums text-foreground"
                    >
                      <div>{formatCurrency(yearlyData[year].expenses.total)}</div>
                      {prevYear && (
                        <div className={`text-xs ${getGrowthColor(growth)}`}>
                          {formatPercent(growth)}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Goals Section */}
              <div className="px-3 py-2 text-sm font-semibold text-blue-700 dark:text-blue-300">Goals & Savings</div>
              {goals.map((goal) => (
                <div
                    key={`goals-${goal.id}`}
                    className="grid border-b border-border/30"
                    style={{ gridTemplateColumns }}
                  >
                    <div className="flex items-center gap-2 bg-blue-50/40 p-3 text-sm capitalize text-foreground">
                      {goal.name}
                    </div>
                    {years.map((year) => (
                      <div
                        key={`${year}-goals-${goal.id}`}
                        className="bg-blue-50/20 p-3 text-right text-sm tabular-nums text-foreground"
                      >
                        {formatCurrency(yearlyData[year].goals[goal.id] ?? 0)}
                      </div>
                    ))}
                  </div>
                ))}
              <div className="grid border-b border-border/50" style={{ gridTemplateColumns }}>
                <div className="bg-blue-100/60 p-3 text-sm font-semibold text-foreground">Total Goals</div>
                {years.map((year) => (
                  <div
                    key={`goals-total-${year}`}
                    className="bg-blue-100/60 p-3 text-right text-sm font-semibold tabular-nums text-foreground"
                  >
                    {formatCurrency(yearlyData[year].goals.total)}
                  </div>
                ))}
              </div>

              {/* Goals Achievement */}
              <div className="grid border-b border-border/50" style={{ gridTemplateColumns }}>
                <div className="flex items-center gap-2 bg-purple-100/60 p-3 text-sm font-semibold text-foreground">
                  <Target className="h-4 w-4" />
                  Goals Achieved
                </div>
                {years.map((year) => (
                  <div key={`goals-achieved-${year}`} className="bg-purple-100/60 p-3 text-right">
                    <Badge variant={yearlyData[year].goalsAchieved >= 3 ? "default" : "secondary"}>
                      {yearlyData[year].goalsAchieved}/4
                    </Badge>
                  </div>
                ))}
              </div>

              {/* Net Total */}
              <div className="grid border-b border-border/50" style={{ gridTemplateColumns }}>
                <div className="bg-muted/60 p-3 text-sm font-bold text-foreground">Net Savings</div>
                {years.map((year, index) => {
                  const net = yearlyData[year].total
                  const prevYear = index > 0 ? yearlyData[years[index - 1]] : null
                  const growth = prevYear ? ((net - prevYear.total) / Math.abs(prevYear.total)) * 100 : 0

                  return (
                    <div
                      key={`net-${year}`}
                      className={
                        net >= 0
                          ? "bg-green-100/60 p-3 text-right text-sm font-bold tabular-nums text-green-700 dark:text-green-300"
                          : "bg-red-100/60 p-3 text-right text-sm font-bold tabular-nums text-red-700 dark:text-red-300"
                      }
                    >
                      <div>{formatCurrency(net)}</div>
                      {prevYear && <div className={`text-xs ${getGrowthColor(growth)}`}>{formatPercent(growth)}</div>}
                    </div>
                  )
                })}
              </div>

              {/* Future Projections */}
              <div className="grid" style={{ gridTemplateColumns }}>
                <div className="flex items-center gap-2 bg-orange-100/60 p-3 text-sm font-semibold text-foreground">
                  <Calendar className="h-4 w-4" />
                  Projected ({currentYear + 1})
                </div>
                {years.map((year) => (
                  <div key={`projected-${year}`} className="bg-orange-100/60 p-3 text-right text-sm tabular-nums">
                    {year === currentYear ? (
                      <div className="font-semibold text-orange-700 dark:text-orange-300">
                        {formatCurrency(yearlyData[year].projected)}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Monthly breakdown for focus year */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Monthly Breakdown ({focusYear})</CardTitle>
          <CardDescription>Same view, pivoted across the months of your selected year</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="w-full" showHorizontalScrollbar>
            <div className="min-w-[1000px]">
              <div
                className="grid border-b border-border/50 bg-background text-sm font-semibold"
                style={{ gridTemplateColumns: monthlyGridTemplateColumns }}
              >
                <div className="p-3 text-muted-foreground">Category</div>
                {MONTH_LABELS.map(month => (
                  <div key={month} className="p-3 text-center text-muted-foreground">
                    {month}
                  </div>
                ))}
              </div>

              {[
                { label: "Total Income", key: "income", accent: "bg-green-100/60" },
                { label: "Total Expenses", key: "expenses", accent: "bg-red-100/60" },
                { label: "Goals", key: "goals", accent: "bg-blue-100/60" },
                { label: "Savings", key: "savings", accent: "bg-purple-100/60" },
                { label: "Net", key: "net", accent: "bg-muted/60" },
              ].map(row => (
                <div
                  key={row.label}
                  className="grid border-b border-border/40 text-sm font-medium"
                  style={{ gridTemplateColumns: monthlyGridTemplateColumns }}
                >
                  <div className={`${row.accent} p-3 text-foreground`}>{row.label}</div>
                  {monthlyBreakdown.map(entry => (
                    <div
                      key={`${row.label}-${entry.month}`}
                      className={`${row.accent.replace("100", "50")} p-3 text-right tabular-nums`}
                    >
                      {formatCurrency(entry[row.key as keyof typeof entry] as number)}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Chart Visualization */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Yearly Financial Trends</CardTitle>
              <CardDescription>Historical performance and future projections</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={chartView === 'line' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setChartView('line')}
              >
                Line
              </Button>
              <Button
                variant={chartView === 'bar' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setChartView('bar')}
              >
                Bar
              </Button>
              <Button
                variant={chartView === 'area' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setChartView('area')}
              >
                Area
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              {chartView === 'line' ? (
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis tickFormatter={formatCurrency} />
                  <Tooltip formatter={(value: any) => formatCurrency(value)} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="income"
                    stroke="hsl(var(--success))"
                    strokeWidth={2}
                    name="Income"
                  />
                  <Line
                    type="monotone"
                    dataKey="expenses"
                    stroke="hsl(var(--destructive))"
                    strokeWidth={2}
                    name="Expenses"
                  />
                  <Line
                    type="monotone"
                    dataKey="goals"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    name="Goals"
                  />
                  <Line
                    type="monotone"
                    dataKey="projected"
                    stroke="hsl(var(--warning))"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="Projected"
                  />
                </LineChart>
              ) : chartView === 'bar' ? (
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis tickFormatter={formatCurrency} />
                  <Tooltip formatter={(value: any) => formatCurrency(value)} />
                  <Legend />
                  <Bar dataKey="income" fill="hsl(var(--success))" name="Income" />
                  <Bar dataKey="expenses" fill="hsl(var(--destructive))" name="Expenses" />
                  <Bar dataKey="goals" fill="hsl(var(--primary))" name="Goals" />
                </BarChart>
              ) : (
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis tickFormatter={formatCurrency} />
                  <Tooltip formatter={(value: any) => formatCurrency(value)} />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="net"
                    stackId="1"
                    stroke="hsl(var(--primary))"
                    fill="hsl(var(--primary))"
                    name="Net Savings"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}