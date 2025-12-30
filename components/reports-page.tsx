"use client"

import { useState, Suspense, useMemo } from "react"
import {
  Calendar,
  Download,
  BarChart2,
  PieChart,
  TrendingUp,
  DollarSign,
  Tag,
  CircleDollarSign,
  ArrowUpDown,
  Wallet,
} from "lucide-react"
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TableSortLabel } from "@mui/material"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { format, startOfMonth, endOfMonth, subMonths } from "date-fns"
import { useBudgetStore } from "@/hooks/use-budget-store"
import type { Category } from "@/hooks/use-budget-store"
import { IncomeExpenseChart } from "@/components/income-expense-chart"
import { CategoryBreakdownChart } from "@/components/category-breakdown-chart"
import { useRouter, useSearchParams } from "next/navigation"
import { CashFlowPage } from "@/components/cash-flow-page"

const getTableSx = () => ({
  color: (theme: { palette: { mode: "light" | "dark" } }) => (theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff"),
  "& .MuiTableCell-root": {
    color: (theme: { palette: { mode: "light" | "dark" } }) =>
      theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff",
    borderColor: "rgba(148, 163, 184, 0.2)",
  },
  "& thead .MuiTableCell-root": {
    color: (theme: { palette: { mode: "light" | "dark" } }) =>
      theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff",
  },
  "& .MuiTableSortLabel-root": {
    color: (theme: { palette: { mode: "light" | "dark" } }) =>
      theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff",
    "&.Mui-active": {
      color: (theme: { palette: { mode: "light" | "dark" } }) =>
        theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff",
    },
    "& .MuiTableSortLabel-icon": {
      color: (theme: { palette: { mode: "light" | "dark" } }) =>
        theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff",
    },
  },
})

type ExpenseSummaryColumn = "name" | "amount" | "change"

type ExpenseSummaryRow = {
  name: string
  amount: number
  change: number
}

type ExpenseAnalysisRow = {
  name: string
  budgeted: number
  actual: number
}

type IncomeAnalysisRow = {
  name: string
  amount: number
  change: number
}

type NetWorthRow = {
  name: string
  balance: number
  allocation: number
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

const formatCurrency = (value: number) => currencyFormatter.format(value)

function ReportsContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const view = searchParams.get("view") || "reports"

  const { transactions, categories, accounts } = useBudgetStore()
  const [activeTab, setActiveTab] = useState("overview")
  const [dateRange, setDateRange] = useState<[Date, Date]>([
    startOfMonth(subMonths(new Date(), 2)),
    endOfMonth(new Date()),
  ])
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
  const [selectedPeriod, setSelectedPeriod] = useState<string>("last-3-months")
  const [expenseOrderBy, setExpenseOrderBy] = useState<ExpenseSummaryColumn>("name")
  const [expenseOrder, setExpenseOrder] = useState<"asc" | "desc">("asc")

  const categoryLookup = useMemo(() => {
    return categories.reduce(
      (acc, category) => {
        acc.byId[category.id] = category
        if (!acc.byType[category.type]) {
          acc.byType[category.type] = []
        }
        acc.byType[category.type].push(category)
        return acc
      },
      { byId: {} as Record<string, Category>, byType: {} as Record<string, Category[]> },
    )
  }, [categories])

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const date = new Date(transaction.date)
      return date >= dateRange[0] && date <= dateRange[1]
    })
  }, [transactions, dateRange])

  const expenseTransactions = useMemo(
    () => filteredTransactions.filter((transaction) => transaction.amount < 0),
    [filteredTransactions],
  )

  const incomeTransactions = useMemo(
    () => filteredTransactions.filter((transaction) => transaction.amount > 0),
    [filteredTransactions],
  )

  const expenseSummaryData = useMemo<ExpenseSummaryRow[]>(() => {
    const map = new Map<string, ExpenseSummaryRow>()

    expenseTransactions.forEach((transaction) => {
      const category = categoryLookup.byId[transaction.categoryId]
      const key = category?.name || "Uncategorized"
      const previous = map.get(key) || { name: key, amount: 0, change: 0 }
      previous.amount += Math.abs(transaction.amount)
      map.set(key, previous)
    })

    if (map.size === 0) {
      return [{ name: "No expenses yet", amount: 0, change: 0 }]
    }

    return Array.from(map.values()).sort((a, b) => b.amount - a.amount)
  }, [expenseTransactions, categoryLookup])

  const expenseAnalysisRows = useMemo<ExpenseAnalysisRow[]>(() => {
    return expenseSummaryData.map((row) => ({
      ...row,
      budgeted: 0,
      actual: row.amount,
    }))
  }, [expenseSummaryData])

  const incomeAnalysisRows = useMemo<IncomeAnalysisRow[]>(() => {
    if (incomeTransactions.length === 0) {
      return [{ name: "No income yet", amount: 0, change: 0 }]
    }

    const map = new Map<string, IncomeAnalysisRow>()
    incomeTransactions.forEach((transaction) => {
      const category = categoryLookup.byId[transaction.categoryId]
      const key = category?.name || "Uncategorized"
      const previous = map.get(key) || { name: key, amount: 0, change: 0 }
      previous.amount += transaction.amount
      map.set(key, previous)
    })

    return Array.from(map.values()).sort((a, b) => b.amount - a.amount)
  }, [incomeTransactions, categoryLookup])

  const netWorthRows = useMemo<NetWorthRow[]>(() => {
    if (!accounts.length) {
      return [{ name: "No accounts yet", balance: 0, allocation: 0 }]
    }

    const total = accounts.reduce((sum, account) => sum + (account.balance || 0), 0)
    return accounts.map((account) => ({
      name: account.name,
      balance: account.balance || 0,
      allocation: total ? Math.round(((account.balance || 0) / total) * 100) : 0,
    }))
  }, [accounts])

  const sortedExpenseSummary = useMemo(() => {
    const getValue = (row: (typeof expenseSummaryData)[number], column: ExpenseSummaryColumn) => {
      switch (column) {
        case "amount":
          return row.amount
        case "change":
          return row.change
        default:
          return row.name.toLowerCase()
      }
    }

    return [...expenseSummaryData].sort((a, b) => {
      const valueA = getValue(a, expenseOrderBy)
      const valueB = getValue(b, expenseOrderBy)

      if (valueA < valueB) {
        return expenseOrder === "asc" ? -1 : 1
      }
      if (valueA > valueB) {
        return expenseOrder === "asc" ? 1 : -1
      }
      return 0
    })
  }, [expenseOrderBy, expenseOrder, expenseSummaryData])

  const handleExpenseSort = (column: ExpenseSummaryColumn) => {
    if (expenseOrderBy === column) {
      setExpenseOrder(expenseOrder === "asc" ? "desc" : "asc")
    } else {
      setExpenseOrderBy(column)
      setExpenseOrder("asc")
    }
  }

  const handleViewChange = (value: string) => {
    router.push(`/reports?view=${value}`, { scroll: false })
  }

  // Handle period selection
  const handlePeriodChange = (value: string) => {
    setSelectedPeriod(value)

    switch (value) {
      case "current-month":
        setDateRange([startOfMonth(new Date()), endOfMonth(new Date())])
        break
      case "previous-month":
        const prevMonth = subMonths(new Date(), 1)
        setDateRange([startOfMonth(prevMonth), endOfMonth(prevMonth)])
        break
      case "last-3-months":
        setDateRange([startOfMonth(subMonths(new Date(), 2)), endOfMonth(new Date())])
        break
      case "last-6-months":
        setDateRange([startOfMonth(subMonths(new Date(), 5)), endOfMonth(new Date())])
        break
      case "year-to-date":
        setDateRange([new Date(new Date().getFullYear(), 0, 1), new Date()])
        break
      case "custom":
        setIsDatePickerOpen(true)
        break
    }
  }

  if (view === "cash-flow") {
    return (
      <div className="space-y-4">
        <CashFlowPage
          viewToggle={
            <Tabs value={view} onValueChange={handleViewChange} className="w-full sm:w-auto">
              <TabsList className="grid w-full grid-cols-2 sm:w-[300px]">
                <TabsTrigger value="cash-flow">Cash Flow</TabsTrigger>
                <TabsTrigger value="reports">Reports</TabsTrigger>
              </TabsList>
            </Tabs>
          }
        />
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 space-y-6 text-foreground">
      <div className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Reports</h1>
            <p className="text-muted-foreground">Analyze your financial data</p>
          </div>
          <Tabs value={view} onValueChange={handleViewChange} className="w-full md:w-auto">
            <TabsList className="grid w-full grid-cols-2 md:w-[320px]">
              <TabsTrigger value="cash-flow">Cash Flow</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex flex-wrap items-center gap-2 md:justify-end">
          <Select value={selectedPeriod} onValueChange={handlePeriodChange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="current-month">Current Month</SelectItem>
              <SelectItem value="previous-month">Previous Month</SelectItem>
              <SelectItem value="last-3-months">Last 3 Months</SelectItem>
              <SelectItem value="last-6-months">Last 6 Months</SelectItem>
              <SelectItem value="year-to-date">Year to Date</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>

          <Popover open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="ml-auto">
                <Calendar className="mr-2 h-4 w-4" />
                {format(dateRange[0], "MMM d, yyyy")} - {format(dateRange[1], "MMM d, yyyy")}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <div className="p-3">
                <div className="space-y-3">
                  <div className="font-medium">Date Range</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div>
                      <div className="text-sm mb-1">Start Date</div>
                      <CalendarComponent
                        mode="single"
                        selected={dateRange[0]}
                        onSelect={(date) => date && setDateRange([date, dateRange[1]])}
                        initialFocus
                      />
                    </div>
                    <div>
                      <div className="text-sm mb-1">End Date</div>
                      <CalendarComponent
                        mode="single"
                        selected={dateRange[1]}
                        onSelect={(date) => date && setDateRange([dateRange[0], date])}
                        initialFocus
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button size="sm" variant="outline" onClick={() => setIsDatePickerOpen(false)}>
                      Cancel
                    </Button>
                    <Button size="sm" onClick={() => setIsDatePickerOpen(false)}>
                      Apply
                    </Button>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="flex w-full items-center gap-1 rounded-full bg-muted/60 px-1 py-1 ring-1 ring-border/60 dark:bg-slate-900/30 dark:ring-slate-800/70">
          <TabsTrigger
            value="overview"
            className="flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition data-[state=active]:bg-primary data-[state=active]:text-primary-foreground dark:text-slate-200"
          >
            <BarChart2 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger
            value="expenses"
            className="flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition data-[state=active]:bg-primary data-[state=active]:text-primary-foreground dark:text-slate-200"
          >
            <PieChart className="h-4 w-4" />
            Expenses
          </TabsTrigger>
          <TabsTrigger
            value="income"
            className="flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition data-[state=active]:bg-primary data-[state=active]:text-primary-foreground dark:text-slate-200"
          >
            <TrendingUp className="h-4 w-4" />
            Income
          </TabsTrigger>
          <TabsTrigger
            value="net-worth"
            className="flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition data-[state=active]:bg-primary data-[state=active]:text-primary-foreground dark:text-slate-200"
          >
            <DollarSign className="h-4 w-4" />
            Net Worth
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="pt-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Income vs Expenses</CardTitle>
                <CardDescription>
                  {format(dateRange[0], "MMMM d, yyyy")} - {format(dateRange[1], "MMMM d, yyyy")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <IncomeExpenseChart transactions={transactions} dateRange={dateRange} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Expense Breakdown</CardTitle>
                <CardDescription>Where your money is going</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="rounded-xl border border-border/40">
                  <TableContainer
                    component={Paper}
                    elevation={0}
                    sx={{ bgcolor: "transparent", backgroundImage: "none", borderRadius: 12 }}
                  >
                    <Table
                      size="small"
                      aria-label="expense summary"
                      sx={{
                        color: (theme) => (theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff"),
                        "& .MuiTableCell-root": {
                          color: (theme) => (theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff"),
                          borderColor: "rgba(148, 163, 184, 0.2)",
                        },
                        "& thead .MuiTableCell-root": {
                          color: (theme) => (theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff"),
                        },
                        "& .MuiTableSortLabel-root": {
                          color: (theme) => (theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff"),
                          "&.Mui-active": {
                            color: (theme) => (theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff"),
                          },
                          "& .MuiTableSortLabel-icon": {
                            color: (theme) => (theme.palette.mode === "light" ? "hsl(var(--foreground))" : "#fff"),
                          },
                        },
                      }}
                    >
                      <TableHead>
                        <TableRow>
                          <TableCell>
                            <div className="flex items-center gap-2 text-sm font-semibold">
                              <Tag className="h-4 w-4 text-muted-foreground" />
                              <TableSortLabel
                                active={expenseOrderBy === "name"}
                                direction={expenseOrderBy === "name" ? expenseOrder : "asc"}
                                onClick={() => handleExpenseSort("name")}
                              >
                                Name
                              </TableSortLabel>
                            </div>
                          </TableCell>
                          <TableCell align="right">
                            <div className="flex items-center justify-end gap-2 text-sm font-semibold">
                              <CircleDollarSign className="h-4 w-4 text-muted-foreground" />
                              <TableSortLabel
                                active={expenseOrderBy === "amount"}
                                direction={expenseOrderBy === "amount" ? expenseOrder : "asc"}
                                onClick={() => handleExpenseSort("amount")}
                              >
                                Amount
                              </TableSortLabel>
                            </div>
                          </TableCell>
                          <TableCell align="right">
                            <div className="flex items-center justify-end gap-2 text-sm font-semibold">
                              <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
                              <TableSortLabel
                                active={expenseOrderBy === "change"}
                                direction={expenseOrderBy === "change" ? expenseOrder : "asc"}
                                onClick={() => handleExpenseSort("change")}
                              >
                                MoM Change
                              </TableSortLabel>
                            </div>
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {sortedExpenseSummary.map((row) => (
                          <TableRow key={row.name}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-card text-muted-foreground border border-border/40">
                                  <Tag className="h-4 w-4" />
                                </span>
                                <span className="font-medium">{row.name}</span>
                              </div>
                            </TableCell>
                            <TableCell align="right" className="font-semibold">
                              ${row.amount.toLocaleString()}
                            </TableCell>
                            <TableCell align="right">
                              <span className={row.change >= 0 ? "text-green-400" : "text-red-400"}>
                                {row.change > 0 ? "+" : ""}
                                {row.change}%
                              </span>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Category Breakdown</CardTitle>
                <CardDescription>Visualize spending across categories</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <CategoryBreakdownChart showCard={false} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="expenses" className="pt-4">
          <Card className="border-0 shadow-none rounded-none">
            <CardHeader>
              <CardTitle>Expense Analysis</CardTitle>
              <CardDescription>Detailed breakdown of your expenses</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <TableContainer component={Paper} elevation={0} sx={{ bgcolor: "transparent", borderRadius: 16 }}>
                <Table size="small" aria-label="expense analysis" sx={getTableSx()}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Category</TableCell>
                      <TableCell align="right">Budgeted</TableCell>
                      <TableCell align="right">Actual</TableCell>
                      <TableCell align="right">Variance</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {expenseAnalysisRows.map((row) => {
                      const variance = row.actual - row.budgeted
                      return (
                        <TableRow key={row.name}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-card text-muted-foreground border border-border/40">
                                <PieChart className="h-4 w-4" />
                              </span>
                              <span className="font-medium">{row.name}</span>
                            </div>
                          </TableCell>
                          <TableCell align="right">
                            {row.budgeted.toLocaleString("en-US", { style: "currency", currency: "USD" })}
                          </TableCell>
                          <TableCell align="right">
                            {row.actual.toLocaleString("en-US", { style: "currency", currency: "USD" })}
                          </TableCell>
                          <TableCell align="right" sx={{ color: variance > 0 ? "orange.300" : "success.main" }}>
                            {variance >= 0 ? "+" : ""}
                            {variance.toLocaleString("en-US", { style: "currency", currency: "USD" })}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="income" className="pt-4">
          <Card className="border-0 shadow-none rounded-none">
            <CardHeader>
              <CardTitle>Income Analysis</CardTitle>
              <CardDescription>Detailed breakdown of your income sources</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <TableContainer component={Paper} elevation={0} sx={{ bgcolor: "transparent", borderRadius: 16 }}>
                <Table size="small" aria-label="income analysis" sx={getTableSx()}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Source</TableCell>
                      <TableCell align="right">Amount</TableCell>
                      <TableCell align="right">MoM Change</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {incomeAnalysisRows.map((row) => (
                      <TableRow key={row.name}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-card text-muted-foreground border border-border/40">
                              <TrendingUp className="h-4 w-4" />
                            </span>
                            <span className="font-medium">{row.name}</span>
                          </div>
                        </TableCell>
                        <TableCell align="right">
                          {row.amount.toLocaleString("en-US", { style: "currency", currency: "USD" })}
                        </TableCell>
                        <TableCell align="right" sx={{ color: row.change >= 0 ? "success.main" : "error.main" }}>
                          {row.change >= 0 ? "+" : ""}
                          {row.change.toFixed(1)}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="net-worth" className="pt-4">
          <Card className="border-0 shadow-none">
            <CardHeader>
              <CardTitle>Net Worth Tracking</CardTitle>
              <CardDescription>Track your net worth over time</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <TableContainer component={Paper} elevation={0} sx={{ bgcolor: "transparent", borderRadius: 16 }}>
                <Table size="small" aria-label="net worth summary" sx={getTableSx()}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Account</TableCell>
                      <TableCell align="right">Balance</TableCell>
                      <TableCell align="right">Allocation</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {netWorthRows.map((row) => (
                      <TableRow key={row.name}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-card text-muted-foreground border border-border/40">
                              <Wallet className="h-4 w-4" />
                            </span>
                            <span className="font-medium">{row.name}</span>
                          </div>
                        </TableCell>
                        <TableCell align="right">
                          {row.balance.toLocaleString("en-US", { style: "currency", currency: "USD" })}
                        </TableCell>
                        <TableCell align="right">{row.allocation}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export function ReportsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading reports...</div>}>
      <ReportsContent />
    </Suspense>
  )
}
