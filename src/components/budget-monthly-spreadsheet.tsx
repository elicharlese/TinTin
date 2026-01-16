"use client"

import React, { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useBudgetStore, type MonthlyBudgetEntry, type MonthlyBudgetSection } from "@/hooks/use-budget-store"
import { useGoalsStore } from "@/hooks/use-goals-store"
import {
  Download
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
  Bar
} from "recharts"

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const

const CELL_ID_DELIMITER = "::"

// Mock data for monthly spreadsheet
type MonthKey = (typeof MONTHS)[number]

type MonthlySection = Record<string, number>

type BudgetSection = MonthlyBudgetSection

type MonthlyEntry = MonthlyBudgetEntry

const createBlankMonthlyEntry = (): MonthlyEntry => ({
  income: {},
  expenses: {},
  goals: {},
  savings: {},
  total: 0,
})

const sumSection = (section: MonthlySection): number => {
  return Object.values(section).reduce((sum, val) => sum + (Number.isFinite(val) ? val : 0), 0)
}

const recalcMonthlyEntry = (entry: MonthlyEntry): MonthlyEntry => {
  const incomeTotal = sumSection(entry.income)
  const expensesTotal = sumSection(entry.expenses)
  const goalsTotal = sumSection(entry.goals)
  const savingsTotal = sumSection(entry.savings)
  return {
    ...entry,
    total: incomeTotal - expensesTotal - goalsTotal - savingsTotal,
  }
}

const generateMonthlyData = (): Record<MonthKey, MonthlyEntry> => {
  const data = {} as Record<MonthKey, MonthlyEntry>
  MONTHS.forEach((month) => {
    data[month] = createBlankMonthlyEntry()
  })
  return data
}

type MonthlyData = ReturnType<typeof generateMonthlyData>

export function BudgetMonthlySpreadsheet() {
  const { categories, accounts, monthlyBudgetAllocations, setMonthlyBudgetAllocation } = useBudgetStore()
  const { goals } = useGoalsStore()
  const [editingCell, setEditingCell] = useState<string | null>(null)
  const [editValue, setEditValue] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [chartView, setChartView] = useState<"line" | "bar">("line")

  const yearKey = String(new Date().getFullYear())
  const monthlyData = useMemo<MonthlyData>(() => {
    const stored = monthlyBudgetAllocations?.[yearKey]
    if (!stored) return generateMonthlyData()

    const next = generateMonthlyData()
    MONTHS.forEach((month) => {
      const entry = stored[month]
      if (!entry) return
      next[month] = {
        income: entry.income ?? {},
        expenses: entry.expenses ?? {},
        goals: entry.goals ?? {},
        savings: entry.savings ?? {},
        total: Number.isFinite(entry.total) ? entry.total : 0,
      }
    })
    return next
  }, [monthlyBudgetAllocations, yearKey])

  const incomeCategories = useMemo(() => {
    return categories.filter((c) => {
      if (c.isHidden || c.type !== "income") return false
      if (c.parentId === "income") return true
      if (c.parentId === null) return c.id !== "income"
      return false
    })
  }, [categories])

  const expenseCategories = useMemo(() => {
    return categories.filter((c) => {
      if (c.isHidden || c.type !== "expense") return false
      if (c.parentId === "expenses") return true
      if (c.parentId === null) return c.id !== "expenses"
      return false
    })
  }, [categories])

  const savingsAccounts = useMemo(() => {
    const savings = accounts.filter((a) => (a.type === "savings" || a.type === "investment") && !a.isHidden)
    if (savings.length === 0) {
      return [{ id: "manual-savings", name: "Savings", type: "savings", balance: 0 }]
    }
    return savings
  }, [accounts])

  const goalRows = useMemo(() => {
    return goals
  }, [goals])

  const rowIdsBySection = useMemo(() => {
    return {
      income: incomeCategories.map((c) => c.id),
      expenses: expenseCategories.map((c) => c.id),
      goals: goalRows.map((g) => g.id),
      savings: savingsAccounts.map((a) => a.id),
    } satisfies Record<BudgetSection, string[]>
  }, [expenseCategories, goalRows, incomeCategories, savingsAccounts])

  const rowLabelById = useMemo(() => {
    const map = new Map<string, string>()
    incomeCategories.forEach((c) => map.set(c.id, c.name))
    expenseCategories.forEach((c) => map.set(c.id, c.name))
    goalRows.forEach((g) => map.set(g.id, g.name))
    savingsAccounts.forEach((a) => map.set(a.id, a.name))
    return map
  }, [expenseCategories, goalRows, incomeCategories, savingsAccounts])

  // Calculate chart data
  const chartData = useMemo(() => {
    return MONTHS.map((month) => ({
      month,
      income: sumSection(monthlyData[month].income),
      expenses: sumSection(monthlyData[month].expenses),
      goals: sumSection(monthlyData[month].goals),
      savings: sumSection(monthlyData[month].savings),
      net: monthlyData[month].total
    }))
  }, [monthlyData])

  const handleCellEdit = (month: MonthKey, section: BudgetSection, rowId: string, value: number) => {
    setMonthlyBudgetAllocation({
      year: yearKey,
      month,
      section,
      rowId,
      value,
    })
  }

  const startEditing = (month: MonthKey, section: BudgetSection, rowId: string, currentValue: number) => {
    setEditingCell([month, section, rowId].join(CELL_ID_DELIMITER))
    setEditValue(currentValue.toString())
  }

  const saveEdit = () => {
    if (!editingCell) return

    const [month, section, rowId] = editingCell.split(CELL_ID_DELIMITER) as [MonthKey, BudgetSection, string]
    const value = parseFloat(editValue) || 0

    handleCellEdit(month, section, rowId, value)
    setEditingCell(null)
    setEditValue("")
  }

  const cancelEdit = () => {
    setEditingCell(null)
    setEditValue("")
  }

  const exportToCSV = () => {
    // Simple CSV export
    const csvContent = [
      ['Month', 'Income Total', 'Expenses Total', 'Goals Total', 'Savings Total', 'Net Total'],
      ...MONTHS.map(month => [
        month,
        sumSection(monthlyData[month].income),
        sumSection(monthlyData[month].expenses),
        sumSection(monthlyData[month].goals),
        sumSection(monthlyData[month].savings),
        monthlyData[month].total
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'monthly-budget.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const currentMonthIndex = new Date().getMonth()
  const gridTemplateColumns = React.useMemo(
    () => `minmax(180px, 240px) repeat(${MONTHS.length}, minmax(110px, 1fr))`,
    [],
  )

  const renderEditableCell = (
    month: MonthKey,
    section: BudgetSection,
    rowId: string,
    value: number,
    palette: string,
    editable: boolean,
  ) => {
    const cellId = [month, section, rowId].join(CELL_ID_DELIMITER)
    const isEditing = editingCell === cellId

    return (
      <div
        key={cellId}
        className={`p-3 text-right text-sm tabular-nums text-foreground ${palette}`}
      >
        {editable && isEditing ? (
          <Input
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={saveEdit}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveEdit()
              if (e.key === "Escape") cancelEdit()
            }}
            className="h-8 text-right"
            autoFocus
          />
        ) : editable ? (
          <button
            type="button"
            className="w-full cursor-pointer rounded px-1 py-0.5 text-right transition hover:bg-foreground/10"
            onClick={() => startEditing(month, section, rowId, value)}
          >
            {formatCurrency(value)}
          </button>
        ) : (
          <span className="text-muted-foreground">-</span>
        )}
      </div>
    )
  }

  const renderSectionRows = (
    section: BudgetSection,
    title: string,
    titleClassName: string,
    labelPalette: string,
    cellPalette: string,
    totalPalette: string,
  ) => {
    const rowIds = rowIdsBySection[section]
    const hasRows = rowIds.length > 0
    const sectionTotalByMonth = (month: MonthKey) => sumSection(monthlyData[month][section])

    return (
      <>
        <div className={`px-3 py-2 text-sm font-semibold ${titleClassName}`}>{title}</div>
        {hasRows ? (
          rowIds.map((rowId) => (
            <div
              key={`${section}-${rowId}`}
              className="grid border-b border-border/30"
              style={{ gridTemplateColumns }}
            >
              <div className={`${labelPalette} p-3 text-sm text-foreground`}>{rowLabelById.get(rowId) ?? "Unknown"}</div>
              {MONTHS.map((month) =>
                renderEditableCell(
                  month,
                  section,
                  rowId,
                  monthlyData[month][section][rowId] ?? 0,
                  cellPalette,
                  true,
                ),
              )}
            </div>
          ))
        ) : (
          <div className="grid border-b border-border/30" style={{ gridTemplateColumns }}>
            <div className={`${labelPalette} p-3 text-sm text-muted-foreground`}>None</div>
            {MONTHS.map((month) => renderEditableCell(month, section, "none", 0, cellPalette, false))}
          </div>
        )}
        <div className="grid border-b border-border/40" style={{ gridTemplateColumns }}>
          <div className={`${totalPalette} p-3 text-sm font-semibold text-foreground`}>Total {title}</div>
          {MONTHS.map((month) => (
            <div
              key={`${section}-total-${month}`}
              className={`${totalPalette} p-3 text-right text-sm font-semibold tabular-nums text-foreground`}
            >
              {formatCurrency(sectionTotalByMonth(month))}
            </div>
          ))}
        </div>
      </>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold">Monthly Budget Spreadsheet</h3>
          <p className="text-sm text-muted-foreground">
            Interactive budget planning for {new Date().getFullYear()} with editing controls
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-40 rounded-2xl border-border/60 bg-background/80">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="income">Income</SelectItem>
              <SelectItem value="expenses">Expenses</SelectItem>
              <SelectItem value="goals">Goals</SelectItem>
              <SelectItem value="savings">Savings</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={exportToCSV} className="rounded-2xl">
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Spreadsheet */}
      <Card className="border-border/60 bg-card/80">
        <CardHeader>
          <CardTitle className="text-base">Budget Spreadsheet</CardTitle>
          <CardDescription>Click any cell to edit. Calculations update instantly.</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="w-full">
            <div className="min-w-[1024px]">
              {/* Header Row */}
              <div
                className="grid border-b border-border/50 bg-background/60 text-sm font-semibold"
                style={{ gridTemplateColumns }}
              >
                <div className="p-3 text-muted-foreground">Category</div>
                {MONTHS.map((month, index) => (
                  <div key={month} className="p-3 text-center text-muted-foreground">
                    <span className="inline-flex items-center gap-2">
                      {month}
                      {index === currentMonthIndex && (
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-foreground">
                          Current
                        </span>
                      )}
                    </span>
                  </div>
                ))}
              </div>

              {/* Income Section */}
              {(selectedCategory === "all" || selectedCategory === "income") &&
                renderSectionRows(
                  "income",
                  "Income",
                  "text-green-600",
                  "bg-green-50/40",
                  "bg-green-50/20",
                  "bg-green-100/60",
                )}

              {/* Expenses Section */}
              {(selectedCategory === "all" || selectedCategory === "expenses") &&
                renderSectionRows(
                  "expenses",
                  "Expenses",
                  "text-red-600",
                  "bg-red-50/40",
                  "bg-red-50/20",
                  "bg-red-100/60",
                )}

              {/* Goals Section */}
              {(selectedCategory === "all" || selectedCategory === "goals") &&
                renderSectionRows(
                  "goals",
                  "Goals",
                  "text-blue-600",
                  "bg-blue-50/40",
                  "bg-blue-50/20",
                  "bg-blue-100/60",
                )}

              {/* Savings Section */}
              {(selectedCategory === "all" || selectedCategory === "savings") &&
                renderSectionRows(
                  "savings",
                  "Savings",
                  "text-purple-600",
                  "bg-purple-50/40",
                  "bg-purple-50/20",
                  "bg-purple-100/60",
                )}

              {/* Net Total */}
              {selectedCategory === "all" && (
                <div className="grid" style={{ gridTemplateColumns }}>
                  <div className="bg-muted/60 p-3 text-sm font-bold text-foreground">Net Total</div>
                  {MONTHS.map((month) => {
                    const net = monthlyData[month].total
                    return (
                      <div
                        key={`net-${month}`}
                        className={
                          net >= 0
                            ? "bg-green-100/60 p-3 text-right text-sm font-bold tabular-nums text-green-700 dark:text-green-300"
                            : "bg-red-100/60 p-3 text-right text-sm font-bold tabular-nums text-red-700 dark:text-red-300"
                        }
                      >
                        {formatCurrency(net)}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Chart Visualization */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Monthly Trends</CardTitle>
              <CardDescription>Visual representation of your budget data</CardDescription>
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
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              {chartView === 'line' ? (
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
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
                </LineChart>
              ) : (
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={formatCurrency} />
                  <Tooltip formatter={(value: any) => formatCurrency(value)} />
                  <Legend />
                  <Bar dataKey="income" fill="hsl(var(--success))" name="Income" />
                  <Bar dataKey="expenses" fill="hsl(var(--destructive))" name="Expenses" />
                  <Bar dataKey="goals" fill="hsl(var(--primary))" name="Goals" />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}