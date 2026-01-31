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
  Goal,
  Pencil,
  Trash2,
  Check,
  X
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

type BudgetYearlySpreadsheetProps = {
  variant?: "full" | "overview-only"
}

export function BudgetYearlySpreadsheet({ variant = "full" }: BudgetYearlySpreadsheetProps) {
  const {
    transactions,
    categories,
    monthlyBudgetAllocations,
    setMonthlyBudgetAllocation,
    renameMonthlyBudgetRow,
    deleteMonthlyBudgetRow,
  } = useBudgetStore()
  const { goals } = useGoalsStore()
  const [selectedYear, setSelectedYear] = useState<number | null>(null)
  const [chartView, setChartView] = useState<"line" | "bar" | "area">("line")
  const [editingMonthCell, setEditingMonthCell] = useState<
    | {
        month: (typeof MONTH_LABELS)[number]
        section: "income" | "expenses" | "goals" | "savings"
        value: string
      }
    | null
  >(null)
  const [newEntryName, setNewEntryName] = useState<Record<"income" | "expenses" | "goals" | "savings", string>>({
    income: "",
    expenses: "",
    goals: "",
    savings: "",
  })
  const [newEntryAmount, setNewEntryAmount] = useState<Record<"income" | "expenses" | "goals" | "savings", string>>({
    income: "",
    expenses: "",
    goals: "",
    savings: "",
  })
  const [newEntryMonth, setNewEntryMonth] = useState<Record<"income" | "expenses" | "goals" | "savings", string>>({
    income: MONTH_LABELS[new Date().getMonth()],
    expenses: MONTH_LABELS[new Date().getMonth()],
    goals: MONTH_LABELS[new Date().getMonth()],
    savings: MONTH_LABELS[new Date().getMonth()],
  })
  const [renamingRow, setRenamingRow] = useState<
    | {
        section: "income" | "expenses" | "goals" | "savings"
        rowId: string
        value: string
      }
    | null
  >(null)
  const [editingCell, setEditingCell] = useState<
    | {
        section: "income" | "expenses" | "goals" | "savings"
        rowId: string
        year: number
      }
    | null
  >(null)
  const [editingValue, setEditingValue] = useState<string>("")
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 6 }, (_, i) => currentYear - 5 + i)
  const focusYear = selectedYear ?? currentYear
  const focusYearKey = focusYear.toString()

  const { incomeRows, expenseRows } = useMemo(() => {
    const income = categories.filter((c) => c.type === "income" && c.parentId !== null && !c.isHidden)
    const expenses = categories.filter((c) => c.type === "expense" && c.parentId !== null && !c.isHidden)
    return { incomeRows: income, expenseRows: expenses }
  }, [categories])

  const customRowsBySection = useMemo(() => {
    const result: Record<"income" | "expenses" | "goals" | "savings", Set<string>> = {
      income: new Set(),
      expenses: new Set(),
      goals: new Set(),
      savings: new Set(),
    }
    Object.values(monthlyBudgetAllocations ?? {}).forEach((months) => {
      Object.values(months ?? {}).forEach((entry: any) => {
        if (!entry) return
        ;(["income", "expenses", "goals", "savings"] as const).forEach((section) => {
          const sectionMap = entry[section]
          if (!sectionMap) return
          Object.keys(sectionMap).forEach((rowId) => result[section].add(rowId))
        })
      })
    })
    return result
  }, [monthlyBudgetAllocations])

  const yearlyData = useMemo(() => {
    const base = years.reduce((acc, year) => {
      acc[year] = {
        income: { total: 0 },
        expenses: { total: 0 },
        goals: { total: 0 },
        savings: { total: 0 },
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
        base[year].savings.total += sumMap(entry.savings)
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
      const txDate = tx.date ?? new Date().toISOString()
      if (category.type === "income") {
        categorize("income", category.id, amount, txDate)
      } else {
        categorize("expenses", category.id, amount, txDate)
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

  const MONTHLY_ROW_STYLES: Record<"income" | "expenses" | "goals" | "savings", { accent: string; fill: string }> = {
    income: { accent: "bg-emerald-900/50 text-emerald-100", fill: "bg-emerald-900/20 text-foreground" },
    expenses: { accent: "bg-rose-900/50 text-rose-100", fill: "bg-rose-900/20 text-foreground" },
    goals: { accent: "bg-blue-900/50 text-blue-100", fill: "bg-blue-900/20 text-foreground" },
    savings: { accent: "bg-purple-900/50 text-purple-100", fill: "bg-purple-900/20 text-foreground" },
  }

  const SECTION_STYLES: Record<
    "income" | "expenses" | "goals" | "savings" | "net",
    { accent: string; fill: string; cell: string; faint: string }
  > = {
    income: {
      accent: "bg-emerald-900/70 text-emerald-100",
      fill: "bg-emerald-900/40 text-emerald-50",
      cell: "bg-emerald-900/20 text-foreground",
      faint: "bg-emerald-900/10",
    },
    expenses: {
      accent: "bg-rose-900/70 text-rose-100",
      fill: "bg-rose-900/40 text-rose-50",
      cell: "bg-rose-900/20 text-foreground",
      faint: "bg-rose-900/10",
    },
    goals: {
      accent: "bg-blue-900/70 text-blue-100",
      fill: "bg-blue-900/40 text-blue-50",
      cell: "bg-blue-900/20 text-foreground",
      faint: "bg-blue-900/10",
    },
    savings: {
      accent: "bg-purple-900/70 text-purple-100",
      fill: "bg-purple-900/40 text-purple-50",
      cell: "bg-purple-900/20 text-foreground",
      faint: "bg-purple-900/10",
    },
    net: {
      accent: "bg-slate-900/70 text-slate-100",
      fill: "bg-slate-900/40 text-slate-100",
      cell: "bg-slate-900/30 text-slate-100",
      faint: "bg-slate-900/20 text-slate-100",
    },
  }

  const getMonthEntry = (month: (typeof MONTH_LABELS)[number]) => {
    const monthMap = monthlyBudgetAllocations?.[focusYearKey] ?? {}
    return monthMap[month] ?? { income: {}, expenses: {}, goals: {}, savings: {}, total: 0 }
  }

  const updateMonthlyTotal = (
    month: (typeof MONTH_LABELS)[number],
    section: "income" | "expenses" | "goals" | "savings",
    desiredTotal: number,
  ) => {
    const entry = getMonthEntry(month)
    const manualKey = "manual-adjustment"
    const currentManual = entry[section][manualKey] ?? 0
    const currentSectionTotal = Object.values(entry[section] ?? {}).reduce(
      (acc, value) => acc + (Number.isFinite(value) ? (value as number) : 0),
      0,
    )
    const baseWithoutManual = currentSectionTotal - currentManual
    const newManualValue = desiredTotal - baseWithoutManual

    setMonthlyBudgetAllocation({
      year: focusYearKey,
      month,
      section,
      rowId: manualKey,
      value: newManualValue,
    })
  }

  const beginEditingMonthCell = (month: (typeof MONTH_LABELS)[number], section: "income" | "expenses" | "goals" | "savings", value: number) => {
    setEditingMonthCell({ month, section, value: value.toString() })
  }

  const commitEditingMonthCell = () => {
    if (!editingMonthCell) return
    const parsed = parseFloat(editingMonthCell.value)
    const desiredTotal = Number.isFinite(parsed) ? parsed : 0
    updateMonthlyTotal(editingMonthCell.month, editingMonthCell.section, desiredTotal)
    setEditingMonthCell(null)
  }

  const cancelEditingMonthCell = () => setEditingMonthCell(null)

  const renderMonthlyEditableCell = (
    month: (typeof MONTH_LABELS)[number],
    section: "income" | "expenses" | "goals" | "savings",
    value: number,
    fill: string,
  ) => {
    const isEditing = editingMonthCell?.month === month && editingMonthCell?.section === section

    if (isEditing) {
      return (
        <div key={`${section}-${month}`} className={`${fill} p-3 text-right tabular-nums`}>
          <Input
            autoFocus
            value={editingMonthCell.value}
            onChange={(e) => setEditingMonthCell((prev) => (prev ? { ...prev, value: e.target.value } : prev))}
            onBlur={commitEditingMonthCell}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitEditingMonthCell()
              if (e.key === "Escape") cancelEditingMonthCell()
            }}
            className="h-8 text-right"
          />
        </div>
      )
    }

    return (
      <button
        key={`${section}-${month}`}
        type="button"
        className={`${fill} w-full cursor-pointer p-3 text-right tabular-nums transition hover:bg-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:ring-offset-1 focus:ring-offset-background`}
        onClick={() => beginEditingMonthCell(month, section, value)}
        aria-label={`Edit ${section} for ${month}`}
      >
        {formatCurrency(value)}
      </button>
    )
  }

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
      const incomeGrowth = prevYear && prevYear.income.total !== 0
        ? ((yearlyData[year].income.total - prevYear.income.total) / prevYear.income.total) * 100
        : 0
      const expenseGrowth = prevYear && prevYear.expenses.total !== 0
        ? ((yearlyData[year].expenses.total - prevYear.expenses.total) / prevYear.expenses.total) * 100
        : 0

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

  const totalGoalsCount = goals.length

  const sumRowForYear = (year: number, section: "income" | "expenses" | "goals" | "savings", rowId: string) => {
    const months = monthlyBudgetAllocations?.[String(year)] ?? {}
    return Object.values(months).reduce((total, entry: any) => {
      const sectionMap = entry?.[section] ?? {}
      const value = sectionMap[rowId]
      return total + (Number.isFinite(value) ? (value as number) : 0)
    }, 0)
  }

  const handleAddEntry = (section: "income" | "expenses" | "goals" | "savings") => {
    const name = newEntryName[section].trim()
    const month = newEntryMonth[section]
    const amount = Number(newEntryAmount[section])
    if (!name || !Number.isFinite(amount)) return

    const rowId = name
    setMonthlyBudgetAllocation({
      year: focusYearKey,
      month,
      section,
      rowId,
      value: amount,
    })

    setNewEntryName((prev) => ({ ...prev, [section]: "" }))
    setNewEntryAmount((prev) => ({ ...prev, [section]: "" }))
  }

  const startEditing = (
    section: "income" | "expenses" | "goals" | "savings",
    rowId: string,
    year: number,
    currentValue: number,
  ) => {
    setEditingCell({ section, rowId, year })
    setEditingValue(currentValue ? String(currentValue) : "")
  }

  const commitEditing = () => {
    if (!editingCell) return
    const { section, rowId, year } = editingCell
    const amount = Number(editingValue)
    if (!Number.isFinite(amount)) {
      setEditingCell(null)
      setEditingValue("")
      return
    }

    setMonthlyBudgetAllocation({
      year: String(year),
      month: newEntryMonth[section],
      section,
      rowId,
      value: amount,
    })

    setEditingCell(null)
    setEditingValue("")
  }

  const cancelEditing = () => {
    setEditingCell(null)
    setEditingValue("")
  }

  const beginRenamingRow = (section: "income" | "expenses" | "goals" | "savings", rowId: string) => {
    setRenamingRow({ section, rowId, value: rowId })
  }

  const commitRenamingRow = () => {
    if (!renamingRow) return
    const trimmed = renamingRow.value.trim()
    if (!trimmed || trimmed === renamingRow.rowId) {
      setRenamingRow(null)
      return
    }
    renameMonthlyBudgetRow(renamingRow.section, renamingRow.rowId, trimmed)
    setRenamingRow(null)
  }

  const cancelRenamingRow = () => setRenamingRow(null)

  const handleDeleteRow = (section: "income" | "expenses" | "goals" | "savings", rowId: string) => {
    deleteMonthlyBudgetRow(section, rowId)
  }

  const computeGrowth = (previous: number | null | undefined, current: number | null | undefined) => {
    if (!Number.isFinite(previous) || previous === 0 || !Number.isFinite(current)) return null
    return ((current as number) - (previous as number)) / (previous as number) * 100
  }

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)

  const formatPercent = (value: number | null) => {
    if (value === null || !Number.isFinite(value)) return "—"
    return `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`
  }

  const getGrowthColor = (growth: number | null) => {
    if (growth === null || !Number.isFinite(growth)) return "text-muted-foreground"
    if (growth > 5) return "text-green-600"
    if (growth < -5) return "text-red-600"
    return "text-yellow-600"
  }

  const renderEditableCell = ({
    section,
    rowId,
    year,
    currentVal,
    prevVal,
    className,
    key,
    showGrowth = true,
  }: {
    section: "income" | "expenses" | "goals" | "savings"
    rowId: string
    year: number
    currentVal: number
    prevVal?: number
    className: string
    key?: string
    showGrowth?: boolean
  }) => {
    const isEditing =
      editingCell?.section === section && editingCell?.rowId === rowId && editingCell?.year === year
    const growth = computeGrowth(prevVal, currentVal)

    if (isEditing) {
      return (
        <div key={key} className={`${className} flex flex-col items-end gap-2`}>
          <div className="flex w-full items-center gap-2">
            <Input
              autoFocus
              value={editingValue}
              onChange={(e) => setEditingValue(e.target.value)}
              onBlur={commitEditing}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitEditing()
                if (e.key === "Escape") cancelEditing()
              }}
              className="h-9 w-full"
              type="number"
            />
            <select
              className="h-9 rounded-md border border-border/60 bg-background px-2 text-sm"
              value={newEntryMonth[section]}
              onChange={(e) => setNewEntryMonth((prev) => ({ ...prev, [section]: e.target.value }))}
            >
              {MONTH_LABELS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div className="flex w-full items-center justify-between text-[11px] text-muted-foreground">
            <span>Month: {newEntryMonth[section]}</span>
            <div className="flex gap-2">
              <Button
                size="sm"
                className="h-7 px-2 text-xs"
                variant="secondary"
                onMouseDown={(e) => e.preventDefault()}
                onClick={cancelEditing}
              >
                Cancel
              </Button>
              <Button size="sm" className="h-7 px-2 text-xs" onMouseDown={(e) => e.preventDefault()} onClick={commitEditing}>
                Save
              </Button>
            </div>
          </div>
        </div>
      )
    }

    return (
      <button
        type="button"
        onClick={() => startEditing(section, rowId, year, currentVal)}
        className={`${className} text-right transition hover:bg-muted/60`}
        key={key}
      >
        <div>{formatCurrency(currentVal)}</div>
        {showGrowth && growth !== null && Number.isFinite(growth) && (
          <div className={`text-xs ${getGrowthColor(growth)}`}>{formatPercent(growth)}</div>
        )}
      </button>
    )
  }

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

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Annual Budget Overview</CardTitle>
          <CardDescription>Track income, expenses, and goals across multiple years with growth analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="w-full" showHorizontalScrollbar>
            <div className="min-w-[1000px]">
              <div
                className="grid border-b border-border/50 bg-slate-950/60 text-sm font-semibold text-slate-100"
                style={{ gridTemplateColumns }}
              >
                <div className="p-3 text-slate-200/80">Category</div>
                {years.map((year) => (
                  <div key={year} className="flex items-center justify-center gap-2 p-3 text-center text-slate-200/80">
                    <span>{year}</span>
                    {year === currentYear && (
                      <span className="rounded-full bg-slate-800/80 px-2 py-0.5 text-[11px] font-semibold text-slate-50">Current</span>
                    )}
                  </div>
                ))}
              </div>

              {/* Income Section */}
              <div className="grid border-b border-border/40 text-sm" style={{ gridTemplateColumns }}>
                <div className={`${SECTION_STYLES.income.accent} p-3 font-semibold`}>Income</div>
                {years.map((year, index) => {
                  const prevYear = index > 0 ? yearlyData[years[index - 1]] : null
                  const growth = computeGrowth(prevYear?.income.total ?? null, yearlyData[year].income.total)
                  return (
                    <div key={`income-total-header-${year}`} className={`${SECTION_STYLES.income.fill} p-3 text-right tabular-nums`}>
                      <div className="font-semibold">{formatCurrency(yearlyData[year].income.total)}</div>
                      {prevYear && <div className={`text-xs ${getGrowthColor(growth)}`}>{formatPercent(growth)}</div>}
                    </div>
                  )
                })}
              </div>
              <div className="grid border-b border-border/30 text-sm" style={{ gridTemplateColumns }}>
                <div className={`${SECTION_STYLES.income.cell} flex items-center p-3 font-medium`}>Add income</div>
                <div className="col-span-full flex flex-wrap items-center gap-2 p-3 pl-0 sm:col-start-2" style={{ gridColumn: "2 / -1" }}>
                  <Input
                    value={newEntryName.income}
                    onChange={(e) => setNewEntryName((prev) => ({ ...prev, income: e.target.value }))}
                    placeholder="Name"
                    className="h-8 w-32"
                  />
                  <Input
                    value={newEntryAmount.income}
                    onChange={(e) => setNewEntryAmount((prev) => ({ ...prev, income: e.target.value }))}
                    placeholder="Amount"
                    className="h-8 w-28"
                    type="number"
                  />
                  <select
                    className="h-8 rounded-md border border-border/60 bg-background px-2 text-sm"
                    value={newEntryMonth.income}
                    onChange={(e) => setNewEntryMonth((prev) => ({ ...prev, income: e.target.value }))}
                  >
                    {MONTH_LABELS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <Button size="sm" onClick={() => handleAddEntry("income")}>
                    Add
                  </Button>
                  <span className="text-xs text-muted-foreground">Year: {focusYear}</span>
                </div>
              </div>

              {incomeRows.map((row) => (
                <div key={`income-row-${row.id}`} className="grid border-b border-border/30 text-sm" style={{ gridTemplateColumns }}>
                  <div className={`${SECTION_STYLES.income.cell} p-3`}>{row.name}</div>
                  {years.map((year, index) => {
                    const prevYear = index > 0 ? yearlyData[years[index - 1]] : null
                    const prevVal = prevYear?.income[row.id] ?? 0
                    const currentVal = yearlyData[year].income[row.id] ?? 0
                    return renderEditableCell({
                      key: `${year}-income-${row.id}`,
                      section: "income",
                      rowId: row.id,
                      year,
                      currentVal,
                      prevVal,
                      className: `${SECTION_STYLES.income.faint} p-3 text-right tabular-nums`,
                    })
                  })}
                </div>
              ))}

              {/* Manual adjustment row for savings, surfaced from monthly data */}
              <div className="grid border-b border-border/30 text-sm" style={{ gridTemplateColumns }}>
                <div className={`${SECTION_STYLES.savings.cell} p-3`}>Manual Adjustment</div>
                {years.map((year) => {
                  const val = sumRowForYear(year, "savings", "manual-adjustment")
                  return (
                    <div key={`manual-adjustment-${year}`} className={`${SECTION_STYLES.savings.faint} p-3 text-right tabular-nums`}>
                      {formatCurrency(val)}
                    </div>
                  )
                })}
              </div>

              {[...customRowsBySection.income].filter((rowId) => !incomeRows.find((r) => r.id === rowId)).map((rowId) => (
                <div key={`income-custom-${rowId}`} className="grid border-b border-border/30 text-sm" style={{ gridTemplateColumns }}>
                  <div className={`${SECTION_STYLES.income.faint} group flex items-center gap-2 p-3 text-foreground`}>
                    {renamingRow?.section === "income" && renamingRow.rowId === rowId ? (
                      <div className="flex items-center gap-2">
                        <Input
                          autoFocus
                          value={renamingRow.value}
                          onChange={(e) => setRenamingRow((prev) => (prev ? { ...prev, value: e.target.value } : prev))}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commitRenamingRow()
                            if (e.key === "Escape") cancelRenamingRow()
                          }}
                          className="h-8 w-32"
                        />
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={commitRenamingRow} aria-label="Save name">
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={cancelRenamingRow} aria-label="Cancel rename">
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <span>{rowId}</span>
                        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => beginRenamingRow("income", rowId)}
                            aria-label="Rename row"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => handleDeleteRow("income", rowId)}
                            aria-label="Delete row"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                  {years.map((year, index) => {
                    const prevYear = index > 0 ? yearlyData[years[index - 1]] : null
                    const prevVal = prevYear?.income[rowId] ?? 0
                    const currentVal = sumRowForYear(year, "income", rowId)
                    return renderEditableCell({
                      key: `${year}-income-${rowId}`,
                      section: "income",
                      rowId,
                      year,
                      currentVal,
                      prevVal,
                      className: `${SECTION_STYLES.income.faint} p-3 text-right tabular-nums`,
                      showGrowth: false,
                    })
                  })}
                </div>
              ))}

              {/* Expenses Section */}
              <div className="grid border-b border-border/40 text-sm" style={{ gridTemplateColumns }}>
                <div className={`${SECTION_STYLES.expenses.accent} p-3 font-semibold`}>Expenses</div>
                {years.map((year, index) => {
                  const prevYear = index > 0 ? yearlyData[years[index - 1]] : null
                  const growth = computeGrowth(prevYear?.expenses.total ?? null, yearlyData[year].expenses.total)
                  return (
                    <div key={`expenses-total-header-${year}`} className={`${SECTION_STYLES.expenses.fill} p-3 text-right tabular-nums`}>
                      <div className="font-semibold">{formatCurrency(yearlyData[year].expenses.total)}</div>
                      {prevYear && <div className={`text-xs ${getGrowthColor(growth)}`}>{formatPercent(growth)}</div>}
                    </div>
                  )
                })}
              </div>
              <div className="grid border-b border-border/30 text-sm" style={{ gridTemplateColumns }}>
                <div className={`${SECTION_STYLES.expenses.cell} flex items-center p-3 font-medium`}>Add expense</div>
                <div className="col-span-full flex flex-wrap items-center gap-2 p-3 pl-0 sm:col-start-2" style={{ gridColumn: "2 / -1" }}>
                  <Input
                    value={newEntryName.expenses}
                    onChange={(e) => setNewEntryName((prev) => ({ ...prev, expenses: e.target.value }))}
                    placeholder="Name"
                    className="h-8 w-32"
                  />
                  <Input
                    value={newEntryAmount.expenses}
                    onChange={(e) => setNewEntryAmount((prev) => ({ ...prev, expenses: e.target.value }))}
                    placeholder="Amount"
                    className="h-8 w-28"
                    type="number"
                  />
                  <select
                    className="h-8 rounded-md border border-border/60 bg-background px-2 text-sm"
                    value={newEntryMonth.expenses}
                    onChange={(e) => setNewEntryMonth((prev) => ({ ...prev, expenses: e.target.value }))}
                  >
                    {MONTH_LABELS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <Button size="sm" onClick={() => handleAddEntry("expenses")}>
                    Add
                  </Button>
                  <span className="text-xs text-muted-foreground">Year: {focusYear}</span>
                </div>
              </div>

              {expenseRows.map((row) => (
                <div key={`expense-row-${row.id}`} className="grid border-b border-border/30 text-sm" style={{ gridTemplateColumns }}>
                  <div className={`${SECTION_STYLES.expenses.cell} p-3`}>{row.name}</div>
                  {years.map((year, index) => {
                    const prevYear = index > 0 ? yearlyData[years[index - 1]] : null
                    const prevVal = prevYear?.expenses[row.id] ?? 0
                    const currentVal = yearlyData[year].expenses[row.id] ?? 0
                    return renderEditableCell({
                      key: `${year}-expenses-${row.id}`,
                      section: "expenses",
                      rowId: row.id,
                      year,
                      currentVal,
                      prevVal,
                      className: `${SECTION_STYLES.expenses.faint} p-3 text-right tabular-nums`,
                    })
                  })}
                </div>
              ))}
              {[...customRowsBySection.expenses].filter((rowId) => !expenseRows.find((r) => r.id === rowId)).map((rowId) => (
                <div key={`expenses-custom-${rowId}`} className="grid border-b border-border/30 text-sm" style={{ gridTemplateColumns }}>
                  <div className={`${SECTION_STYLES.expenses.faint} group flex items-center gap-2 p-3 text-foreground`}>
                    {renamingRow?.section === "expenses" && renamingRow.rowId === rowId ? (
                      <div className="flex items-center gap-2">
                        <Input
                          autoFocus
                          value={renamingRow.value}
                          onChange={(e) => setRenamingRow((prev) => (prev ? { ...prev, value: e.target.value } : prev))}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commitRenamingRow()
                            if (e.key === "Escape") cancelRenamingRow()
                          }}
                          className="h-8 w-32"
                        />
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={commitRenamingRow} aria-label="Save name">
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={cancelRenamingRow} aria-label="Cancel rename">
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <span>{rowId}</span>
                        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => beginRenamingRow("expenses", rowId)}
                            aria-label="Rename row"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => handleDeleteRow("expenses", rowId)}
                            aria-label="Delete row"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                  {years.map((year, index) => {
                    const prevYear = index > 0 ? yearlyData[years[index - 1]] : null
                    const prevVal = prevYear?.expenses[rowId] ?? 0
                    const currentVal = sumRowForYear(year, "expenses", rowId)
                    return renderEditableCell({
                      key: `${year}-expenses-${rowId}`,
                      section: "expenses",
                      rowId,
                      year,
                      currentVal,
                      prevVal,
                      className: `${SECTION_STYLES.expenses.faint} p-3 text-right tabular-nums`,
                      showGrowth: false,
                    })
                  })}
                </div>
              ))}

              {/* Goals Section */}
              <div className="grid border-b border-border/40 text-sm" style={{ gridTemplateColumns }}>
                <div className={`${SECTION_STYLES.goals.accent} p-3 font-semibold`}>Goals & Savings</div>
                {years.map((year) => (
                  <div key={`goals-total-header-${year}`} className={`${SECTION_STYLES.goals.fill} p-3 text-right tabular-nums`}>
                    <div className="font-semibold">{formatCurrency(yearlyData[year].goals.total)}</div>
                    <div className="text-[11px] text-muted-foreground">Goals</div>
                  </div>
                ))}
              </div>
              <div className="grid border-b border-border/30 text-sm" style={{ gridTemplateColumns }}>
                <div className={`${SECTION_STYLES.goals.cell} flex items-center p-3 font-medium`}>Add goal</div>
                <div className="col-span-full flex flex-wrap items-center gap-2 p-3 pl-0 sm:col-start-2" style={{ gridColumn: "2 / -1" }}>
                  <Input
                    value={newEntryName.goals}
                    onChange={(e) => setNewEntryName((prev) => ({ ...prev, goals: e.target.value }))}
                    placeholder="Name"
                    className="h-8 w-32"
                  />
                  <Input
                    value={newEntryAmount.goals}
                    onChange={(e) => setNewEntryAmount((prev) => ({ ...prev, goals: e.target.value }))}
                    placeholder="Amount"
                    className="h-8 w-28"
                    type="number"
                  />
                  <select
                    className="h-8 rounded-md border border-border/60 bg-background px-2 text-sm"
                    value={newEntryMonth.goals}
                    onChange={(e) => setNewEntryMonth((prev) => ({ ...prev, goals: e.target.value }))}
                  >
                    {MONTH_LABELS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <Button size="sm" onClick={() => handleAddEntry("goals")}>
                    Add
                  </Button>
                  <span className="text-xs text-muted-foreground">Year: {focusYear}</span>
                </div>
              </div>

              <div className="grid border-b border-border/30 text-sm" style={{ gridTemplateColumns }}>
                <div className={`${SECTION_STYLES.savings.cell} flex items-center p-3 font-medium`}>Add savings</div>
                <div className="col-span-full flex flex-wrap items-center gap-2 p-3 pl-0 sm:col-start-2" style={{ gridColumn: "2 / -1" }}>
                  <Input
                    value={newEntryName.savings}
                    onChange={(e) => setNewEntryName((prev) => ({ ...prev, savings: e.target.value }))}
                    placeholder="Name"
                    className="h-8 w-32"
                  />
                  <Input
                    value={newEntryAmount.savings}
                    onChange={(e) => setNewEntryAmount((prev) => ({ ...prev, savings: e.target.value }))}
                    placeholder="Amount"
                    className="h-8 w-28"
                    type="number"
                  />
                  <select
                    className="h-8 rounded-md border border-border/60 bg-background px-2 text-sm"
                    value={newEntryMonth.savings}
                    onChange={(e) => setNewEntryMonth((prev) => ({ ...prev, savings: e.target.value }))}
                  >
                    {MONTH_LABELS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <Button size="sm" onClick={() => handleAddEntry("savings")}>
                    Add
                  </Button>
                  <span className="text-xs text-muted-foreground">Year: {focusYear}</span>
                </div>
              </div>
              {goals.map((goal) => (
                <div key={`goals-${goal.id}`} className="grid border-b border-border/30 text-sm" style={{ gridTemplateColumns }}>
                  <div className={`${SECTION_STYLES.goals.cell} p-3`}>{goal.name}</div>
                  {years.map((year, index) => {
                    const prevYear = index > 0 ? yearlyData[years[index - 1]] : null
                    const prevVal = prevYear?.goals[goal.id] ?? 0
                    const currentVal = yearlyData[year].goals[goal.id] ?? 0
                    return renderEditableCell({
                      key: `${year}-goal-${goal.id}`,
                      section: "goals",
                      rowId: goal.id,
                      year,
                      currentVal,
                      prevVal,
                      className: `${SECTION_STYLES.goals.faint} p-3 text-right tabular-nums`,
                    })
                  })}
                </div>
              ))}
              {[...customRowsBySection.goals].filter((rowId) => !goals.find((g) => g.id === rowId)).map((rowId) => (
                <div key={`goals-custom-${rowId}`} className="grid border-b border-border/30 text-sm" style={{ gridTemplateColumns }}>
                  <div className={`${SECTION_STYLES.goals.faint} group flex items-center gap-2 p-3 text-foreground`}>
                    {renamingRow?.section === "goals" && renamingRow.rowId === rowId ? (
                      <div className="flex items-center gap-2">
                        <Input
                          autoFocus
                          value={renamingRow.value}
                          onChange={(e) => setRenamingRow((prev) => (prev ? { ...prev, value: e.target.value } : prev))}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commitRenamingRow()
                            if (e.key === "Escape") cancelRenamingRow()
                          }}
                          className="h-8 w-32"
                        />
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={commitRenamingRow} aria-label="Save name">
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={cancelRenamingRow} aria-label="Cancel rename">
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <span>{rowId}</span>
                        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => beginRenamingRow("goals", rowId)}
                            aria-label="Rename row"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => handleDeleteRow("goals", rowId)}
                            aria-label="Delete row"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                  {years.map((year, index) => {
                    const prevYear = index > 0 ? yearlyData[years[index - 1]] : null
                    const prevVal = prevYear?.goals[rowId] ?? 0
                    const currentVal = sumRowForYear(year, "goals", rowId)
                    return renderEditableCell({
                      key: `${year}-goals-${rowId}`,
                      section: "goals",
                      rowId,
                      year,
                      currentVal,
                      prevVal,
                      className: `${SECTION_STYLES.goals.faint} p-3 text-right tabular-nums`,
                      showGrowth: false,
                    })
                  })}
                </div>
              ))}

              {/* Savings rows */}
              <div className="grid border-b border-border/30 text-sm" style={{ gridTemplateColumns }}>
                <div className={`${SECTION_STYLES.savings.accent} p-3 font-semibold`}>Savings</div>
                {years.map((year) => (
                  <div key={`savings-total-${year}`} className={`${SECTION_STYLES.savings.fill} p-3 text-right tabular-nums`}>
                    <div className="font-semibold">{formatCurrency(yearlyData[year].savings.total)}</div>
                    <div className="text-[11px] text-muted-foreground">Total</div>
                  </div>
                ))}
              </div>
              {[...customRowsBySection.savings].map((rowId) => (
                <div key={`savings-row-${rowId}`} className="grid border-b border-border/30 text-sm" style={{ gridTemplateColumns }}>
                  <div className={`${SECTION_STYLES.savings.faint} group flex items-center gap-2 p-3 text-foreground`}>
                    {renamingRow?.section === "savings" && renamingRow.rowId === rowId ? (
                      <div className="flex items-center gap-2">
                        <Input
                          autoFocus
                          value={renamingRow.value}
                          onChange={(e) => setRenamingRow((prev) => (prev ? { ...prev, value: e.target.value } : prev))}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commitRenamingRow()
                            if (e.key === "Escape") cancelRenamingRow()
                          }}
                          className="h-8 w-32"
                        />
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={commitRenamingRow} aria-label="Save name">
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={cancelRenamingRow} aria-label="Cancel rename">
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <span>{rowId}</span>
                        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => beginRenamingRow("savings", rowId)}
                            aria-label="Rename row"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => handleDeleteRow("savings", rowId)}
                            aria-label="Delete row"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                  {years.map((year, index) => {
                    const prevYear = index > 0 ? yearlyData[years[index - 1]] : null
                    const prevVal = prevYear?.savings[rowId] ?? 0
                    const currentVal = sumRowForYear(year, "savings", rowId)
                    return renderEditableCell({
                      key: `${year}-savings-${rowId}`,
                      section: "savings",
                      rowId,
                      year,
                      currentVal,
                      prevVal,
                      className: `${SECTION_STYLES.savings.faint} p-3 text-right tabular-nums`,
                      showGrowth: false,
                    })
                  })}
                </div>
              ))}

              <div className="grid border-b border-border/50 text-sm font-semibold" style={{ gridTemplateColumns }}>
                <div className={`${SECTION_STYLES.net.accent} p-3`}>Net</div>
                {years.map((year, index) => {
                  const net = yearlyData[year].total
                  const prevYear = index > 0 ? yearlyData[years[index - 1]] : null
                  const growth = computeGrowth(prevYear?.total ?? null, net)

                  return (
                    <div
                      key={`net-${year}`}
                      className={`${SECTION_STYLES.net.fill} p-3 text-right tabular-nums`}
                    >
                      <div className="font-semibold text-slate-50">{formatCurrency(net)}</div>
                      {prevYear && <div className={`text-xs ${getGrowthColor(growth)}`}>{formatPercent(growth)}</div>}
                    </div>
                  )
                })}
              </div>
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Monthly breakdown for focus year */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Monthly Breakdown ({focusYear})</CardTitle>
          <CardDescription>Editable totals by month</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="w-full" showHorizontalScrollbar>
            <div className="min-w-[1000px]">
              <div
                className="grid border-b border-border/40 bg-slate-900/60 text-sm font-semibold text-slate-100"
                style={{ gridTemplateColumns: monthlyGridTemplateColumns }}
              >
                <div className="sticky left-0 z-10 bg-slate-900/80 p-3">Category</div>
                {MONTH_LABELS.map((month) => (
                  <div key={month} className="p-3 text-center text-slate-200/80">
                    {month}
                  </div>
                ))}
              </div>

              {[
                { label: "Total Income", key: "income" as const },
                { label: "Total Expenses", key: "expenses" as const },
                { label: "Goals", key: "goals" as const },
                { label: "Savings", key: "savings" as const },
              ].map((row) => (
                <div
                  key={row.label}
                  className="grid border-b border-border/30 text-sm font-medium"
                  style={{ gridTemplateColumns: monthlyGridTemplateColumns }}
                >
                  <div className={`${MONTHLY_ROW_STYLES[row.key].accent} sticky left-0 z-10 p-3 font-semibold`}>{row.label}</div>
                  {monthlyBreakdown.map((entry) =>
                    renderMonthlyEditableCell(
                      entry.month as (typeof MONTH_LABELS)[number],
                      row.key,
                      entry[row.key],
                      MONTHLY_ROW_STYLES[row.key].fill,
                    ),
                  )}
                </div>
              ))}

              {/* Net remains computed-only */}
              <div
                className="grid border-b border-border/40 text-sm font-semibold text-slate-100"
                style={{ gridTemplateColumns: monthlyGridTemplateColumns }}
              >
                <div className="sticky left-0 z-10 bg-slate-900/70 p-3">Net</div>
                {monthlyBreakdown.map((entry) => (
                  <div key={`net-${entry.month}`} className="bg-slate-900/40 p-3 text-right tabular-nums text-slate-100">
                    {formatCurrency(entry.net)}
                  </div>
                ))}
              </div>
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {variant === "full" && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Yearly Financial Trends</CardTitle>
                <CardDescription>Historical performance and future projections</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button variant={chartView === "line" ? "default" : "outline"} size="sm" onClick={() => setChartView("line")}>
                  Line
                </Button>
                <Button variant={chartView === "bar" ? "default" : "outline"} size="sm" onClick={() => setChartView("bar")}>
                  Bar
                </Button>
                <Button variant={chartView === "area" ? "default" : "outline"} size="sm" onClick={() => setChartView("area")}>
                  Area
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                {chartView === "line" ? (
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="year" />
                    <YAxis tickFormatter={formatCurrency} />
                    <Tooltip formatter={(value: any) => formatCurrency(value)} />
                    <Legend />
                    <Line type="monotone" dataKey="income" stroke="hsl(var(--success))" strokeWidth={2} name="Income" />
                    <Line type="monotone" dataKey="expenses" stroke="hsl(var(--destructive))" strokeWidth={2} name="Expenses" />
                    <Line type="monotone" dataKey="net" stroke="hsl(var(--primary))" strokeWidth={2} name="Net" />
                  </LineChart>
                ) : chartView === "bar" ? (
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="year" />
                    <YAxis tickFormatter={formatCurrency} />
                    <Tooltip formatter={(value: any) => formatCurrency(value)} />
                    <Legend />
                    <Bar dataKey="income" fill="hsl(var(--success))" name="Income" />
                    <Bar dataKey="expenses" fill="hsl(var(--destructive))" name="Expenses" />
                    <Bar dataKey="net" fill="hsl(var(--primary))" name="Net" />
                  </BarChart>
                ) : (
                  <AreaChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="year" />
                    <YAxis tickFormatter={formatCurrency} />
                    <Tooltip formatter={(value: any) => formatCurrency(value)} />
                    <Legend />
                    <Area type="monotone" dataKey="income" stroke="hsl(var(--success))" fill="hsl(var(--success))" fillOpacity={0.15} name="Income" />
                    <Area type="monotone" dataKey="expenses" stroke="hsl(var(--destructive))" fill="hsl(var(--destructive))" fillOpacity={0.15} name="Expenses" />
                    <Area type="monotone" dataKey="net" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.15} name="Net" />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}