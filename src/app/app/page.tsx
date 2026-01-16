"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { useBudgetStore } from "@/hooks/use-budget-store"
import { useWalletModal } from "@solana/wallet-adapter-react-ui"
import { RecentTransactions } from "@/components/recent-transactions"
import { AccountsSummary } from "@/components/accounts-summary"
import { BudgetProgress } from "@/components/budget-progress"
import { GoalsSummary } from "@/components/goals-summary"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useToast } from "@/hooks/use-toast"
import {
  Activity,
  AlertTriangle,
  Bell,
  CalendarClock,
  ChartPie,
  CheckCircle,
  CreditCard,
  DollarSign,
  Download,
  LineChart,
  PieChart as PieChartIcon,
  PiggyBank,
  PlugZap,
  Printer,
  Share2,
  TrendingDown,
  TrendingUp,
} from "lucide-react"
import { endOfMonth, format, startOfMonth } from "date-fns"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

export default function AppDashboard() {
  const { isAuthenticated, isLoading } = useAuth()
  const { setVisible } = useWalletModal()
  const router = useRouter()
  const { toast } = useToast()
  const { accounts, transactions, budgets, categories, budgetPeriods } = useBudgetStore()

  const analyticsHighlights: { title: string; value: string; subtext: string; trend: string; trendDirection: "up" | "down" }[] =
    []

  const cashFlowData: { month: string; income: number; expenses: number }[] = []

  const categoryBreakdown: { name: string; value: number; color: string }[] = []

  const upcomingSubscriptions: { id: string; name: string; amount: number; due: string; impact: string }[] = []

  const monthlyReports: { id: string; title: string; ready: boolean; size: string; generatedAt: string }[] = []

  const scheduledReports: { id: string; title: string; cadence: string; nextRun: string; status: string }[] = []

  const notifications = useMemo(
    () =>
      [] as {
        id: string
        title: string
        message: string
        date: string
        type: "alert" | "bill" | "budget" | "system"
        priority: "high" | "medium" | "low"
        read: boolean
      }[],
    [],
  )

  const [notificationsState, setNotificationsState] = useState(notifications)

  useEffect(() => {
    setNotificationsState(notifications)
  }, [notifications])

  const unreadCount = useMemo(() => notificationsState.filter((n) => !n.read).length, [notificationsState])

  const [isPrintDialogOpen, setIsPrintDialogOpen] = useState(false)
  const [isCreateReportDialogOpen, setIsCreateReportDialogOpen] = useState(false)
  const [isCreateScheduleDialogOpen, setIsCreateScheduleDialogOpen] = useState(false)
  const [isManageScheduleDialogOpen, setIsManageScheduleDialogOpen] = useState(false)
  const [isNotificationSettingsDialogOpen, setIsNotificationSettingsDialogOpen] = useState(false)
  const [isAlertRulesDialogOpen, setIsAlertRulesDialogOpen] = useState(false)

  const [channels, setChannels] = useState({
    inApp: true,
    email: true,
    push: false,
  })

  const [alertRules, setAlertRules] = useState({
    largeTransactionGuard: true,
    budgetThresholds: true,
    goalCelebrations: false,
    largeTransactionThreshold: 400,
    budgetThresholdPercent: 90,
  })

  const [reportDraft, setReportDraft] = useState({
    title: "Monthly Package",
    format: "PDF" as "PDF" | "CSV",
  })

  const [scheduleDraft, setScheduleDraft] = useState({
    cadence: "Monthly" as "Weekly" | "Monthly" | "Quarterly",
    delivery: "Email" as "Email" | "In-app",
  })

  const monthRange = useMemo(() => {
    const start = startOfMonth(new Date())
    const end = endOfMonth(new Date())
    return { start, end }
  }, [])

  const totalBalance = useMemo(() => {
    return accounts.reduce((sum, account) => sum + account.balance, 0)
  }, [accounts])

  const investmentsBalance = useMemo(() => {
    return accounts.filter((account) => account.type === "investment").reduce((sum, account) => sum + account.balance, 0)
  }, [accounts])

  const monthlySpending = useMemo(() => {
    return transactions.reduce((sum, transaction) => {
      const date = new Date(transaction.date)
      if (transaction.amount < 0 && date >= monthRange.start && date <= monthRange.end) {
        return sum + Math.abs(transaction.amount)
      }
      return sum
    }, 0)
  }, [transactions, monthRange])

  const activeBudgetPeriod = useMemo(() => {
    return (
      budgetPeriods.find((period) => period.isActive) ?? {
        id: "current-month",
        name: "Current Month",
        startDate: monthRange.start.toISOString(),
        endDate: monthRange.end.toISOString(),
        isActive: true,
      }
    )
  }, [budgetPeriods, monthRange])

  const budgetTotals = useMemo(() => {
    if (budgets.length === 0) {
      return { total: 0, spent: 0, remaining: 0 }
    }

    const totalBudgetAmount = budgets.reduce((sum, budget) => sum + budget.amount, 0)
    const budgetCategoryIds = new Set(budgets.map((budget) => budget.categoryId))
    const categoryMap = new Map(categories.map((category) => [category.id, category]))
    const start = new Date(activeBudgetPeriod.startDate)
    const end = new Date(activeBudgetPeriod.endDate)

    const isInBudgetCategory = (categoryId?: string | null) => {
      if (!categoryId) return false
      let current = categoryMap.get(categoryId)
      while (current) {
        if (budgetCategoryIds.has(current.id)) return true
        if (!current.parentId) break
        current = categoryMap.get(current.parentId)
      }
      return false
    }

    const spent = transactions.reduce((sum, transaction) => {
      const date = new Date(transaction.date)
      if (transaction.amount < 0 && date >= start && date <= end && isInBudgetCategory(transaction.categoryId)) {
        return sum + Math.abs(transaction.amount)
      }
      return sum
    }, 0)

    return {
      total: totalBudgetAmount,
      spent,
      remaining: totalBudgetAmount - spent,
    }
  }, [budgets, categories, transactions, activeBudgetPeriod])

  const formatCurrency = (value: number) =>
    value.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
    })

  const getNotificationIcon = (type: (typeof notificationsState)[number]["type"]) => {
    switch (type) {
      case "alert":
        return <AlertTriangle className="h-5 w-5 text-red-500" />
      case "bill":
        return <CreditCard className="h-5 w-5 text-amber-500" />
      case "budget":
        return <TrendingUp className="h-5 w-5 text-orange-500" />
      default:
        return <Bell className="h-5 w-5 text-emerald-500" />
    }
  }

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="flex-1 p-4 md:p-8 pt-6">
        <div className="mx-auto max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle>Connect your wallet to continue</CardTitle>
              <CardDescription>
                You can explore TinTin after connecting a Solana wallet. This opens the wallet popout.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Button
                onClick={() => {
                  setVisible(true)
                }}
              >
                Connect Wallet
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  router.push("/budget")
                }}
              >
                Continue without connecting
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // If authenticated, show the dashboard
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Last updated: Today at 9:41 AM</span>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{formatCurrency(totalBalance)}</div>
                <p className="text-xs text-muted-foreground">
                  {accounts.length === 0
                    ? "Connect an account to populate balances"
                    : `${accounts.length} linked account${accounts.length > 1 ? "s" : ""}`}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Spending</CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{formatCurrency(monthlySpending)}</div>
                <p className="text-xs text-muted-foreground">
                  {transactions.length === 0
                    ? "No spending recorded yet"
                    : `${transactions.length} transaction${transactions.length > 1 ? "s" : ""}`}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Investments</CardTitle>
                <LineChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{formatCurrency(investmentsBalance)}</div>
                <p className="text-xs text-muted-foreground">
                  {accounts.filter((account) => account.type === "investment").length === 0
                    ? "Add portfolios to track performance"
                    : `${accounts.filter((account) => account.type === "investment").length} portfolio${
                        accounts.filter((account) => account.type === "investment").length > 1 ? "s" : ""
                      }`}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Budget Remaining</CardTitle>
                <PiggyBank className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div
                  className={`text-2xl font-bold ${budgetTotals.remaining < 0 ? "text-destructive" : "text-foreground"}`}
                >
                  {formatCurrency(budgetTotals.remaining)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {budgets.length === 0
                    ? "Create a budget to track progress"
                    : `${formatCurrency(budgetTotals.spent)} spent of ${formatCurrency(budgetTotals.total)}`}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Restructured grid layout with Budget Progress spanning 2 rows */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            {/* Recent Transactions - 4 columns */}
            <Card className="col-span-4 row-span-1">
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>Your latest financial activity</CardDescription>
              </CardHeader>
              <CardContent>
                <RecentTransactions />
              </CardContent>
            </Card>

            {/* Accounts Summary - 3 columns */}
            <Card className="col-span-3 row-span-1">
              <CardHeader>
                <CardTitle>Accounts Summary</CardTitle>
                <CardDescription>Your financial accounts overview</CardDescription>
              </CardHeader>
              <CardContent>
                <AccountsSummary />
              </CardContent>
            </Card>

            {/* Budget Progress - 7 columns, spanning 2 rows */}
            <Card className="col-span-7 row-span-2">
              <CardHeader>
                <CardTitle>Budget Progress</CardTitle>
                <CardDescription>Your spending against budget categories</CardDescription>
              </CardHeader>
              <CardContent>
                <BudgetProgress />
              </CardContent>
            </Card>

            {/* Financial Goals - 7 columns, spanning 2 rows */}
            <Card className="col-span-7 row-span-2">
              <CardHeader>
                <CardTitle>Financial Goals</CardTitle>
                <CardDescription>Track your progress towards goals</CardDescription>
              </CardHeader>
              <CardContent>
                <GoalsSummary />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {analyticsHighlights.length === 0 ? (
              <Card className="md:col-span-2 lg:col-span-4 border-dashed border border-border/60 bg-card/70">
                <CardHeader className="pb-0">
                  <CardTitle>No analytics highlights yet</CardTitle>
                  <CardDescription>Connect accounts or upload data to see trend cards.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
                  <div className="rounded-2xl border border-border/40 bg-background/60 p-3 text-primary">
                    <PlugZap className="h-6 w-6" />
                  </div>
                  <p className="text-sm text-muted-foreground max-w-md">
                    We&rsquo;ll surface proactive insights as soon as transaction and balance data starts flowing in.
                  </p>
                  <Button size="sm" variant="outline" onClick={() => router.push("/accounts")}>Connect a source</Button>
                </CardContent>
              </Card>
            ) : (
              analyticsHighlights.map((highlight) => (
                <Card key={highlight.title}>
                  <CardHeader className="pb-2">
                    <CardDescription>{highlight.subtext}</CardDescription>
                    <CardTitle className="text-2xl">{highlight.value}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{highlight.title}</span>
                    <span
                      className={`flex items-center gap-1 ${
                        highlight.trendDirection === "up" ? "text-emerald-500" : "text-rose-500"
                      }`}
                    >
                      {highlight.trendDirection === "up" ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : (
                        <TrendingDown className="h-4 w-4" />
                      )}
                      {highlight.trend}
                    </span>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          <div className="grid gap-4 lg:grid-cols-5">
            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle>Cash Flow Balance</CardTitle>
                <CardDescription>Monthly comparison of income and spending</CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                {cashFlowData.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border/60 bg-card/70 p-6 text-center">
                    <div className="rounded-full border border-border/50 bg-background/70 p-3 text-primary">
                      <Activity className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-base font-medium">No cash flow data yet</p>
                      <p className="text-sm text-muted-foreground">Add transactions to visualize monthly inflows vs outflows.</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => router.push("/transactions")}>Add a transaction</Button>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={cashFlowData}>
                      <defs>
                        <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#34d399" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#34d399" stopOpacity={0.1} />
                        </linearGradient>
                        <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f97316" stopOpacity={0.7} />
                          <stop offset="95%" stopColor="#f97316" stopOpacity={0.05} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={(value) => `$${value / 1000}k`} />
                      <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="income"
                        stroke="#10b981"
                        fill="url(#incomeGradient)"
                        strokeWidth={2}
                      />
                      <Area type="monotone" dataKey="expenses" stroke="#f97316" fill="url(#expenseGradient)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
              <CardFooter className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Avg monthly surplus: $2,180</span>
                <Badge variant="outline" className="text-emerald-600 border-emerald-200">
                  Healthy
                </Badge>
              </CardFooter>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Spending Breakdown</CardTitle>
                <CardDescription>Share of expenses by category</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-4">
                {categoryBreakdown.length === 0 ? (
                  <div className="flex h-48 w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border/60 bg-card/70 p-4 text-center">
                    <div className="rounded-full border border-border/50 bg-background/70 p-2.5 text-primary">
                      <ChartPie className="h-5 w-5" />
                    </div>
                    <p className="text-sm text-muted-foreground">Categorize expenses to visualize your spending mix.</p>
                    <Button size="xs" variant="ghost" onClick={() => router.push("/categories")}>Review categories</Button>
                  </div>
                ) : (
                  <>
                    <div className="h-48 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={categoryBreakdown}
                            dataKey="value"
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={80}
                            paddingAngle={4}
                          >
                            {categoryBreakdown.map((entry) => (
                              <Cell key={entry.name} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="w-full space-y-2 text-sm">
                      {categoryBreakdown.map((category) => (
                        <div key={category.name} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: category.color }} />
                            {category.name}
                          </div>
                          <span className="font-medium">${category.value.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Upcoming Recurring Spend</CardTitle>
                <CardDescription>Track predictable cash outflows</CardDescription>
              </div>
              <Badge variant="outline" className="gap-1">
                <PieChartIcon className="h-3.5 w-3.5" />
                Forecasted $2,047
              </Badge>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {upcomingSubscriptions.length === 0 ? (
                <div className="md:col-span-2 lg:col-span-4 flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border/60 bg-card/70 p-6 text-center">
                  <div className="rounded-full border border-border/40 bg-background/60 p-3 text-primary">
                    <CalendarClock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-base font-medium">No recurring spend detected</p>
                    <p className="text-sm text-muted-foreground">Add recurring bills to track predictable cash outflows.</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => router.push("/recurring")}>Add recurring bill</Button>
                </div>
              ) : (
                upcomingSubscriptions.map((subscription) => (
                  <div key={subscription.id} className="rounded-lg border border-border/50 p-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{subscription.name}</span>
                      <Badge variant="outline">{subscription.impact}</Badge>
                    </div>
                    <div className="mt-3 text-2xl font-semibold">${subscription.amount.toLocaleString()}</div>
                    <p className="text-sm text-muted-foreground">Next charge: {subscription.due}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-lg font-semibold">Generated Reports</h3>
              <p className="text-sm text-muted-foreground">Download, print, or share your most recent exports.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsPrintDialogOpen(true)
                }}
              >
                <Printer className="mr-2 h-4 w-4" />
                Print
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Download all
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onSelect={() => {
                      toast({ title: "Download started", description: "Preparing a PDF bundle." })
                    }}
                  >
                    Download as PDF
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => {
                      toast({ title: "Download started", description: "Preparing a CSV bundle." })
                    }}
                  >
                    Download as CSV
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Share2 className="mr-2 h-4 w-4" />
                    Share
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onSelect={async () => {
                      const url = typeof window !== "undefined" ? window.location.href : ""
                      try {
                        if (typeof navigator !== "undefined" && navigator.clipboard) {
                          await navigator.clipboard.writeText(url)
                        }
                        toast({ title: "Link copied", description: "Report link copied to clipboard." })
                      } catch {
                        toast({ title: "Copy failed", description: "Could not copy the link." })
                      }
                    }}
                  >
                    Copy link
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => {
                      toast({ title: "Share", description: "Sharing options will be available once exports are generated." })
                    }}
                  >
                    Share via email
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Monthly Packages</CardTitle>
                <CardDescription>Auto-generated at the start of each month</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {monthlyReports.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 bg-card/70 p-8 text-center">
                    <p className="text-sm text-muted-foreground mb-3">You haven&rsquo;t generated any reports yet.</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full px-4"
                      onClick={() => {
                        setIsCreateReportDialogOpen(true)
                      }}
                    >
                      Create report
                    </Button>
                  </div>
                ) : (
                  monthlyReports.map((report) => (
                    <div key={report.id} className="flex flex-col gap-2 rounded-lg border border-border/40 p-4 md:flex-row md:items-center">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{report.title}</h4>
                          <Badge variant={report.ready ? "success" : "warning"}>{report.ready ? "Ready" : "Processing"}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Generated {format(new Date(report.generatedAt), "MMM d, yyyy")} · {report.size}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" disabled={!report.ready}>
                          <Download className="mr-1.5 h-4 w-4" />
                          PDF
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Share2 className="mr-1.5 h-4 w-4" />
                          Share
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Audit Trail</CardTitle>
                  <CardDescription>Last week’s exports</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p className="text-muted-foreground">No recent exports</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-lg font-semibold">Notification Center</h3>
              <p className="text-sm text-muted-foreground">
                {unreadCount} unread · tuned for high-signal alerts
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setNotificationsState((prev) => prev.map((n) => ({ ...n, read: true })))
                  toast({ title: "All caught up", description: "Marked all notifications as read." })
                }}
              >
                Mark all read
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setIsNotificationSettingsDialogOpen(true)
                }}
              >
                Notification settings
              </Button>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Stay on top of important financial moments</CardDescription>
            </CardHeader>
            <CardContent className="p-4">
              {notificationsState.length === 0 ? (
                <div className="flex h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 bg-card/80 text-center">
                  <Bell className="h-6 w-6 text-primary" />
                  <p className="mt-3 text-sm text-muted-foreground">You’re all caught up. New activity will land here.</p>
                </div>
              ) : (
                <ScrollArea className="h-[320px] pr-3">
                  <div className="space-y-3">
                    {notificationsState.map((notification) => (
                      <div
                        key={notification.id}
                        className={`rounded-xl border border-border/50 p-3 ${
                          notification.read ? "bg-card/60" : "bg-primary/5"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="rounded-full bg-background p-2">{getNotificationIcon(notification.type)}</div>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                              <h4 className="font-semibold text-sm">{notification.title}</h4>
                              <span className="text-xs text-muted-foreground">
                                {format(new Date(notification.date), "MMM d")}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground">{notification.message}</p>
                            <div className="flex items-center gap-2 pt-1.5">
                              <Badge
                                variant="outline"
                                className={
                                  notification.priority === "high"
                                    ? "border-red-200 text-red-600"
                                    : notification.priority === "medium"
                                      ? "border-amber-200 text-amber-600"
                                      : "border-emerald-200 text-emerald-600"
                                }
                              >
                                {notification.priority}
                              </Badge>
                              {notification.read ? (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 px-2 text-[11px]"
                                  onClick={() => {
                                    setNotificationsState((prev) =>
                                      prev.map((n) => (n.id === notification.id ? { ...n, read: false } : n)),
                                    )
                                    toast({ title: "Marked unread", description: "We’ll resurface this alert." })
                                  }}
                                >
                                  Mark unread
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-6 px-2 text-[11px]"
                                  onClick={() => {
                                    setNotificationsState((prev) =>
                                      prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n)),
                                    )
                                    toast({ title: "Dismissed", description: "We’ve filed this into history." })
                                  }}
                                >
                                  Mark read
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Channels</CardTitle>
                <CardDescription>Where you receive alerts</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex items-center justify-between rounded-lg border border-border/50 p-3">
                  <div>
                    <p className="font-medium">In-app</p>
                    <p className="text-muted-foreground">Instant banners & inbox</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant={channels.inApp ? "success" : "outline"} size="sm" className="h-8 rounded-full px-3">
                        {channels.inApp ? "Enabled" : "Paused"}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onSelect={() => {
                          setChannels((prev) => ({ ...prev, inApp: !prev.inApp }))
                        }}
                      >
                        {channels.inApp ? "Pause" : "Enable"}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onSelect={() => {
                          setIsNotificationSettingsDialogOpen(true)
                        }}
                      >
                        Configure
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border/50 p-3">
                  <div>
                    <p className="font-medium">Email</p>
                    <p className="text-muted-foreground">Daily digest & escalations</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant={channels.email ? "success" : "outline"} size="sm" className="h-8 rounded-full px-3">
                        {channels.email ? "Enabled" : "Paused"}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onSelect={() => {
                          setChannels((prev) => ({ ...prev, email: !prev.email }))
                        }}
                      >
                        {channels.email ? "Pause" : "Enable"}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onSelect={() => {
                          setIsNotificationSettingsDialogOpen(true)
                        }}
                      >
                        Configure
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border/50 p-3">
                  <div>
                    <p className="font-medium">Push</p>
                    <p className="text-muted-foreground">Mobile app notifications</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant={channels.push ? "success" : "outline"} size="sm" className="h-8 rounded-full px-3">
                        {channels.push ? "Enabled" : "Paused"}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onSelect={() => {
                          setChannels((prev) => ({ ...prev, push: !prev.push }))
                        }}
                      >
                        {channels.push ? "Pause" : "Enable"}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onSelect={() => {
                          setIsNotificationSettingsDialogOpen(true)
                        }}
                      >
                        Configure
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Alert Rules</CardTitle>
                <CardDescription>High-signal filters and automations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                  <div>
                    <p className="font-medium">Large Transaction Guard</p>
                    <p className="text-muted-foreground">Trigger when a single transaction exceeds $400</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <div>
                    <p className="font-medium">Budget Thresholds</p>
                    <p className="text-muted-foreground">Alert when any discretionary category hits 90%</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Bell className="h-4 w-4 text-slate-500" />
                  <div>
                    <p className="font-medium">Goal Celebrations</p>
                    <p className="text-muted-foreground">Send a push + email when a savings goal is achieved</p>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setIsAlertRulesDialogOpen(true)
                  }}
                >
                  Configure rules
                </Button>
              </CardFooter>
            </Card>
          </div>

          <Dialog open={isNotificationSettingsDialogOpen} onOpenChange={setIsNotificationSettingsDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Notification settings</DialogTitle>
                <DialogDescription>Choose where TinTin can reach you for high-signal alerts.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 p-[5px]">
                <div className="flex items-center justify-between rounded-lg border border-border/50 p-4">
                  <div className="space-y-1">
                    <Label>In-app</Label>
                    <p className="text-sm text-muted-foreground">Instant banners & inbox</p>
                  </div>
                  <Switch
                    checked={channels.inApp}
                    onCheckedChange={(checked) => {
                      setChannels((prev) => ({ ...prev, inApp: checked }))
                    }}
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border/50 p-4">
                  <div className="space-y-1">
                    <Label>Email</Label>
                    <p className="text-sm text-muted-foreground">Daily digest & escalations</p>
                  </div>
                  <Switch
                    checked={channels.email}
                    onCheckedChange={(checked) => {
                      setChannels((prev) => ({ ...prev, email: checked }))
                    }}
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border/50 p-4">
                  <div className="space-y-1">
                    <Label>Push</Label>
                    <p className="text-sm text-muted-foreground">Mobile app notifications</p>
                  </div>
                  <Switch
                    checked={channels.push}
                    onCheckedChange={(checked) => {
                      setChannels((prev) => ({ ...prev, push: checked }))
                    }}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsNotificationSettingsDialogOpen(false)
                  }}
                >
                  Done
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isAlertRulesDialogOpen} onOpenChange={setIsAlertRulesDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Alert rules</DialogTitle>
                <DialogDescription>Fine-tune the automations and thresholds that power your alerts.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-5 p-[5px]">
                <div className="flex items-center justify-between rounded-lg border border-border/50 p-4">
                  <div className="space-y-1">
                    <Label>Large Transaction Guard</Label>
                    <p className="text-sm text-muted-foreground">Trigger when a single transaction exceeds a threshold.</p>
                  </div>
                  <Switch
                    checked={alertRules.largeTransactionGuard}
                    onCheckedChange={(checked) => {
                      setAlertRules((prev) => ({ ...prev, largeTransactionGuard: checked }))
                    }}
                  />
                </div>
                <div className="grid gap-2 rounded-lg border border-border/50 p-4">
                  <Label>Large transaction threshold (USD)</Label>
                  <Input
                    inputMode="numeric"
                    value={alertRules.largeTransactionThreshold}
                    onChange={(event) => {
                      const nextValue = Number(event.target.value)
                      setAlertRules((prev) => ({ ...prev, largeTransactionThreshold: Number.isFinite(nextValue) ? nextValue : prev.largeTransactionThreshold }))
                    }}
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border/50 p-4">
                  <div className="space-y-1">
                    <Label>Budget Thresholds</Label>
                    <p className="text-sm text-muted-foreground">Alert when any discretionary category hits your percent limit.</p>
                  </div>
                  <Switch
                    checked={alertRules.budgetThresholds}
                    onCheckedChange={(checked) => {
                      setAlertRules((prev) => ({ ...prev, budgetThresholds: checked }))
                    }}
                  />
                </div>
                <div className="grid gap-2 rounded-lg border border-border/50 p-4">
                  <Label>Budget threshold (%)</Label>
                  <Input
                    inputMode="numeric"
                    value={alertRules.budgetThresholdPercent}
                    onChange={(event) => {
                      const nextValue = Number(event.target.value)
                      setAlertRules((prev) => ({ ...prev, budgetThresholdPercent: Number.isFinite(nextValue) ? nextValue : prev.budgetThresholdPercent }))
                    }}
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border/50 p-4">
                  <div className="space-y-1">
                    <Label>Goal Celebrations</Label>
                    <p className="text-sm text-muted-foreground">Send a push + email when a savings goal is achieved.</p>
                  </div>
                  <Switch
                    checked={alertRules.goalCelebrations}
                    onCheckedChange={(checked) => {
                      setAlertRules((prev) => ({ ...prev, goalCelebrations: checked }))
                    }}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  onClick={() => {
                    setIsAlertRulesDialogOpen(false)
                    toast({ title: "Rules updated", description: "Your alert preferences have been saved." })
                  }}
                >
                  Save changes
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>

        <Dialog open={isPrintDialogOpen} onOpenChange={setIsPrintDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Print reports</DialogTitle>
              <DialogDescription>Choose what you want to print once reports are available.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-3 text-sm">
              <p className="text-muted-foreground">Printing will use your browser&rsquo;s print dialog.</p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsPrintDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setIsPrintDialogOpen(false)
                  if (typeof window !== "undefined") {
                    window.print()
                  }
                }}
              >
                Continue
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isCreateReportDialogOpen} onOpenChange={setIsCreateReportDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create report</DialogTitle>
              <DialogDescription>Generate a new export package for your accounts, budgets, and transactions.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="report-title">Report title</Label>
                <Input
                  id="report-title"
                  value={reportDraft.title}
                  onChange={(event) => {
                    setReportDraft((prev) => ({ ...prev, title: event.target.value }))
                  }}
                />
              </div>
              <div className="grid gap-2">
                <Label>Format</Label>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="justify-between">
                      {reportDraft.format}
                      <span className="text-muted-foreground">Change</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <DropdownMenuItem
                      onSelect={() => {
                        setReportDraft((prev) => ({ ...prev, format: "PDF" }))
                      }}
                    >
                      PDF
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => {
                        setReportDraft((prev) => ({ ...prev, format: "CSV" }))
                      }}
                    >
                      CSV
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateReportDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setIsCreateReportDialogOpen(false)
                  toast({ title: "Report queued", description: `${reportDraft.title} will be generated as ${reportDraft.format}.` })
                }}
              >
                Generate
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isCreateScheduleDialogOpen} onOpenChange={setIsCreateScheduleDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create schedule</DialogTitle>
              <DialogDescription>Automate report delivery so you never miss a monthly check-in.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label>Cadence</Label>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="justify-between">
                      {scheduleDraft.cadence}
                      <span className="text-muted-foreground">Change</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <DropdownMenuItem
                      onSelect={() => {
                        setScheduleDraft((prev) => ({ ...prev, cadence: "Weekly" }))
                      }}
                    >
                      Weekly
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => {
                        setScheduleDraft((prev) => ({ ...prev, cadence: "Monthly" }))
                      }}
                    >
                      Monthly
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => {
                        setScheduleDraft((prev) => ({ ...prev, cadence: "Quarterly" }))
                      }}
                    >
                      Quarterly
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="grid gap-2">
                <Label>Delivery</Label>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="justify-between">
                      {scheduleDraft.delivery}
                      <span className="text-muted-foreground">Change</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <DropdownMenuItem
                      onSelect={() => {
                        setScheduleDraft((prev) => ({ ...prev, delivery: "Email" }))
                      }}
                    >
                      Email
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => {
                        setScheduleDraft((prev) => ({ ...prev, delivery: "In-app" }))
                      }}
                    >
                      In-app
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateScheduleDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setIsCreateScheduleDialogOpen(false)
                  toast({ title: "Schedule saved", description: `${scheduleDraft.cadence} reports will be delivered via ${scheduleDraft.delivery}.` })
                }}
              >
                Save schedule
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isManageScheduleDialogOpen} onOpenChange={setIsManageScheduleDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Scheduled reports</DialogTitle>
              <DialogDescription>Review or adjust existing report automations.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-3 text-sm">
              {scheduledReports.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border/60 p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-3">No schedules yet.</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full px-4"
                    onClick={() => {
                      setIsManageScheduleDialogOpen(false)
                      setIsCreateScheduleDialogOpen(true)
                    }}
                  >
                    Create schedule
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {scheduledReports.map((report) => (
                    <div key={report.id} className="flex items-center justify-between rounded-lg border border-border/50 p-3">
                      <div>
                        <p className="font-medium">{report.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {report.cadence} · Next run {report.nextRun}
                        </p>
                      </div>
                      <Badge variant="outline">{report.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsManageScheduleDialogOpen(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Tabs>
    </div>
  )
}
