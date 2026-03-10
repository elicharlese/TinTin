"use client"
import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RecentTransactions } from "@/components/recent-transactions"
import { AccountsSummary } from "@/components/accounts-summary"
import { BudgetProgress } from "@/components/budget-progress"
import { GoalsSummary } from "@/components/goals-summary"
import { PropertiesPage } from "@/components/pages/properties-page"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/components/ui/use-toast"
import { useBudgetStore, type AccountType } from "@/hooks/use-budget-store"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Bell,
  CheckCircle,
  CreditCard,
  Database,
  Download,
  FileText,
  Info,
  PiggyBank,
  Plus,
  Printer,
  Settings,
  Share2,
  Target,
  TrendingDown,
  TrendingUp,
  Upload,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { TransactionDialog } from "@/components/forms/transaction-dialog"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { format, subDays, startOfMonth, endOfMonth, subMonths } from "date-fns"
import { useRouter } from "next/navigation"

const glassTooltipProps = {
  contentStyle: {
    backgroundColor: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 12,
    backdropFilter: "blur(10px)",
    boxShadow: "0 12px 30px rgba(0,0,0,0.25)",
    color: "hsl(var(--foreground))",
    padding: "12px 14px",
  },
  labelStyle: {
    color: "hsl(var(--foreground))",
    fontWeight: 600,
    marginBottom: 6,
  },
  itemStyle: {
    color: "hsl(var(--foreground))",
  },
  wrapperStyle: {
    outline: "none",
  },
} as const

export function DashboardPage() {
  const [isMounted, setIsMounted] = useState(false)
  const { user } = useAuth()
  const { transactions, accounts, categories, addAccount } = useBudgetStore()
  const hasCorporateAccess = user?.plan === "Corporate" || user?.plan === "TinTin"
  const hasFamilyAccess = user?.plan === "Family" || user?.plan === "TinTin"
  const router = useRouter()
  const { toast } = useToast()
  const [isTransactionOpen, setIsTransactionOpen] = useState(false)
  const [isAccountOpen, setIsAccountOpen] = useState(false)
  const [accountName, setAccountName] = useState("")
  const [accountType, setAccountType] = useState<AccountType>("checking")
  const [accountBalance, setAccountBalance] = useState("")
  const [accountInstitution, setAccountInstitution] = useState("")
  const [accountColor, setAccountColor] = useState("#3b82f6")

  const openReportsGenerator = () => router.push("/reports")
  const handleCorporateExport = async () => {
    try {
      const res = await fetch("/api/corporate/export", { method: "POST" })
      if (!res.ok) throw new Error("Export failed")
      toast({ title: "Export started", description: "We’ll notify you when it’s ready." })
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Please try again shortly.",
        variant: "destructive",
      })
    }
  }

  const handleQuickAddAccount = (e: React.FormEvent) => {
    e.preventDefault()
    const balanceValue = Number.parseFloat(accountBalance || "0")
    if (Number.isNaN(balanceValue)) {
      toast({ variant: "destructive", title: "Invalid balance", description: "Please enter a valid number" })
      return
    }

    if (!accountName.trim()) {
      toast({ variant: "destructive", title: "Name required", description: "Please add an account name" })
      return
    }

    addAccount({
      name: accountName.trim(),
      type: accountType,
      balance: balanceValue,
      institution: accountInstitution.trim(),
      color: accountColor,
    })

    setAccountName("")
    setAccountBalance("")
    setAccountInstitution("")
    setAccountType("checking")
    setAccountColor("#3b82f6")
    setIsAccountOpen(false)
    toast({ title: "Account added", description: "Your account was added." })
  }

  const handleNewDeal = () => {
    router.push("/corporate/deals/new")
  }
  const cardKeyHandler = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      openReportsGenerator()
    }
  }

  const formatCurrency = (value: number) =>
    value.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
    })

  const currentMonthRange = useMemo(() => {
    const start = startOfMonth(new Date())
    const end = endOfMonth(new Date())
    return { start, end }
  }, [])

  const currentMonthTransactions = useMemo(() => {
    // If not signed in, show no transactions
    if (!user) return []
    return transactions.filter((transaction) => {
      if (!transaction.date) return false
      const date = new Date(transaction.date)
      return date >= currentMonthRange.start && date <= currentMonthRange.end
    })
  }, [transactions, currentMonthRange, user])

  const totalBalance = useMemo(() => {
    // If not signed in, show 0 balance
    if (!user) return 0
    return accounts.reduce((sum, account) => sum + account.balance, 0)
  }, [accounts, user])

  const monthlyIncome = useMemo(
    () => currentMonthTransactions.reduce((sum, transaction) => (transaction.amount > 0 ? sum + transaction.amount : sum), 0),
    [currentMonthTransactions],
  )

  const monthlyExpenses = useMemo(
    () =>
      currentMonthTransactions.reduce(
        (sum, transaction) => (transaction.amount < 0 ? sum + Math.abs(transaction.amount) : sum),
        0,
      ),
    [currentMonthTransactions],
  )

  const savingsRate = monthlyIncome === 0 ? 0 : ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100
  const monthlyNet = monthlyIncome - monthlyExpenses

  const incomeCount = useMemo(() => currentMonthTransactions.filter((transaction) => transaction.amount > 0).length, [currentMonthTransactions])
  const expenseCount = useMemo(() => currentMonthTransactions.filter((transaction) => transaction.amount < 0).length, [currentMonthTransactions])

  const monthBuckets = useMemo(() => {
    return Array.from({ length: 12 }, (_, index) => {
      const reference = subMonths(new Date(), 11 - index)
      const start = startOfMonth(reference)
      const end = endOfMonth(reference)
      return {
        label: format(start, "MMM"),
        start,
        end,
      }
    })
  }, [])

  const incomeVsExpenseData = useMemo(() => {
    return monthBuckets.map((bucket) => {
      const monthTransactions = transactions.filter((transaction) => {
        if (!transaction.date) return false
        const date = new Date(transaction.date)
        return date >= bucket.start && date <= bucket.end
      })

      const income = monthTransactions.reduce((sum, transaction) => (transaction.amount > 0 ? sum + transaction.amount : sum), 0)
      const expenses = monthTransactions.reduce(
        (sum, transaction) => (transaction.amount < 0 ? sum + Math.abs(transaction.amount) : sum),
        0,
      )

      return {
        name: bucket.label,
        income,
        expenses,
      }
    })
  }, [transactions, monthBuckets])

  const spendingData = useMemo(() => incomeVsExpenseData.map(({ name, expenses }) => ({ name, amount: expenses })), [incomeVsExpenseData])

  const categoryData = useMemo(() => {
    const totals = new Map<string, number>()

    currentMonthTransactions.forEach((transaction) => {
      if (transaction.amount >= 0) return
      const key = transaction.categoryId ?? "uncategorized"
      totals.set(key, (totals.get(key) ?? 0) + Math.abs(transaction.amount))
    })

    return Array.from(totals.entries())
      .map(([categoryId, value]) => {
        const category = categories.find((c) => c.id === categoryId)
        return {
          name: category?.name ?? "Other",
          value,
          color: category?.color ?? "hsl(var(--primary))",
        }
      })
      .sort((a, b) => b.value - a.value)
  }, [categories, currentMonthTransactions])

  const cashFlowData = incomeVsExpenseData
  const averageMonthlyNet = useMemo(() => {
    if (incomeVsExpenseData.length === 0) return 0
    const totalNet = incomeVsExpenseData.reduce((sum, month) => sum + (month.income - month.expenses), 0)
    return totalNet / incomeVsExpenseData.length
  }, [incomeVsExpenseData])

  // Sample data for reports
  const monthlyReports: any[] = []

  const quarterlyReports: any[] = []

  const corporateMetrics: any[] = []

  const corporatePipeline: any[] = []

  const corporateAccounts: any[] = []

  const corporateTasks: any[] = []

  const campaignPerformance: any[] = []

  // Sample data for notifications
  const notifications: any[] = []

  // Helper function to get notification icon
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "alert":
        return <AlertTriangle className="h-5 w-5 text-red-500" />
      case "bill":
        return <FileText className="h-5 w-5 text-amber-500" />
      case "budget":
        return <AlertTriangle className="h-5 w-5 text-orange-500" />
      case "system":
        return <Info className="h-5 w-5 text-blue-500" />
      case "goal":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      default:
        return <Bell className="h-5 w-5 text-gray-500" />
    }
  }

  // Helper function to get notification badge color
  const getNotificationBadgeColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 hover:bg-red-200"
      case "medium":
        return "bg-amber-100 text-amber-800 hover:bg-amber-200"
      case "low":
      default:
        return "bg-blue-100 text-blue-800 hover:bg-blue-200"
    }
  }

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted) return null

  return (
    <div className="flex-1 space-y-6 pt-[10px] px-[10px]">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Dashboard</h2>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="default" className="rounded-full text-xs sm:text-sm" onClick={() => setIsTransactionOpen(true)}>
            + Add Transaction
          </Button>
          <Button size="sm" variant="outline" className="rounded-full text-xs sm:text-sm" onClick={() => setIsAccountOpen(true)}>
            + Add Account
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="properties">Properties</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          {hasCorporateAccess && <TabsTrigger value="corporate">Corporate</TabsTrigger>}
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="col-span-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  className="h-4 w-4 text-muted-foreground"
                >
                  <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{formatCurrency(totalBalance)}</div>
                <p className="text-xs text-muted-foreground">Linked accounts: {accounts.length || 0}</p>
              </CardContent>
            </Card>

            <Card className="col-span-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Income</CardTitle>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  className="h-4 w-4 text-muted-foreground"
                >
                  <rect width="20" height="14" x="2" y="5" rx="2" />
                  <path d="M2 10h20" />
                </svg>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-success">
                  {monthlyIncome === 0 ? formatCurrency(0) : `+${formatCurrency(monthlyIncome)}`}
                </div>
                <p className="text-xs text-muted-foreground">Current month income</p>
              </CardContent>
            </Card>

            <Card className="col-span-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Expenses</CardTitle>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  className="h-4 w-4 text-muted-foreground"
                >
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-destructive">
                  {monthlyExpenses === 0 ? formatCurrency(0) : `-${formatCurrency(monthlyExpenses)}`}
                </div>
                <p className="text-xs text-muted-foreground">Current month expenses</p>
              </CardContent>
            </Card>

            <Card className="col-span-1">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Savings Rate</CardTitle>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  className="h-4 w-4 text-muted-foreground"
                >
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold gradient-text-emerald">{savingsRate.toFixed(1)}%</div>
                <p className="text-xs text-muted-foreground">Income vs expenses</p>
              </CardContent>
            </Card>
          </div>

          {/* Restructured grid layout with Budget Progress spanning 2 rows */}
          <div className="grid gap-4 grid-cols-1 lg:grid-cols-7">
            {/* Recent Transactions */}
            <Card className="lg:col-span-4 col-span-1 border transition-colors">
              <CardHeader>
                <CardTitle className="gradient-text-primary text-lg sm:text-xl">Recent Transactions</CardTitle>
                <CardDescription className="text-sm">You had 12 transactions this month.</CardDescription>
              </CardHeader>
              <CardContent>
                <RecentTransactions />
              </CardContent>
            </Card>

            {/* Accounts Summary */}
            <Card className="lg:col-span-3 col-span-1 border transition-colors">
              <CardHeader>
                <CardTitle className="gradient-text-primary text-lg sm:text-xl">Accounts Summary</CardTitle>
                <CardDescription className="text-sm">Your financial accounts overview.</CardDescription>
              </CardHeader>
              <CardContent>
                <AccountsSummary />
              </CardContent>
            </Card>

            {/* Budget Progress */}
            <Card className="lg:col-span-7 col-span-1 border transition-colors">
              <CardHeader>
                <CardTitle className="gradient-text-primary text-lg sm:text-xl">Budget Progress</CardTitle>
                <CardDescription className="text-sm">Your monthly budget progress.</CardDescription>
              </CardHeader>
              <CardContent>
                <BudgetProgress />
              </CardContent>
            </Card>

            {/* Financial Goals */}
            <Card className="lg:col-span-7 col-span-1 border transition-colors">
              <CardHeader>
                <CardTitle className="gradient-text-primary text-lg sm:text-xl">Financial Goals</CardTitle>
                <CardDescription className="text-sm">Track your progress towards your goals.</CardDescription>
              </CardHeader>
              <CardContent className="pb-12">
                <GoalsSummary />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {hasCorporateAccess && (
          <TabsContent value="corporate" className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium">Corporate Overview</h3>
                <p className="text-sm text-muted-foreground">Revenue, pipeline, and key accounts at a glance</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleCorporateExport}>
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
                <Button size="sm" onClick={handleNewDeal}>
                  <Plus className="mr-2 h-4 w-4" />
                  New Deal
                </Button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {corporateMetrics.map((metric) => (
                <Card key={metric.label}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">{metric.label}</CardTitle>
                    <CardDescription>{metric.label === "ARR" ? "Annual recurring revenue" : metric.label === "Pipeline" ? "Open pipeline" : metric.label === "Active Deals" ? "Deals in motion" : "At-risk customers"}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex items-end justify-between">
                    <div className="space-y-1">
                      <div className="text-2xl font-bold">
                        {metric.isCount
                          ? metric.value
                          : `${metric.label === "Churn Risk" ? metric.value : formatCurrency(metric.value)}${metric.suffix ?? ""}`}
                      </div>
                      <p className="text-xs text-muted-foreground">{metric.label === "Churn Risk" ? "Trailing 30d" : "MTD"}</p>
                    </div>
                    <Badge
                      variant="secondary"
                      className={metric.positive ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}
                    >
                      {metric.positive ? "↑" : "↓"} {Math.abs(metric.delta)}%
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <Card className="lg:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle>Pipeline by Stage</CardTitle>
                  <CardDescription>Deal count and value across stages</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {corporatePipeline.map((stage) => (
                      <div key={stage.stage} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{stage.stage}</span>
                          <span className="text-muted-foreground">{stage.value} deals · {formatCurrency(stage.amount)}</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted">
                          <div
                            className="h-2 rounded-full bg-primary"
                            style={{ width: `${Math.min(100, (stage.value / 20) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="col-span-1">
                <CardHeader className="pb-3">
                  <CardTitle>Key Accounts</CardTitle>
                  <CardDescription>Owners, stage, and health</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {corporateAccounts.map((account) => (
                    <div key={account.name} className="rounded-md border border-border/60 p-3">
                      <div className="flex items-center justify-between text-sm font-medium">
                        <span>{account.name}</span>
                        <span className="text-muted-foreground">{formatCurrency(account.mrr)}/mo</span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                        <span>{account.owner}</span>
                        <span>{account.stage}</span>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs">
                        <Badge
                          variant="secondary"
                          className={
                            account.health === "Healthy"
                              ? "bg-emerald-100 text-emerald-700"
                              : account.health === "Critical"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-amber-100 text-amber-800"
                          }
                        >
                          {account.health}
                        </Badge>
                        <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="col-span-1">
                <CardHeader className="pb-3">
                  <CardTitle>Team Tasks</CardTitle>
                  <CardDescription>Upcoming actions to keep deals moving</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {corporateTasks.map((task) => (
                    <div key={task.title} className="flex items-center justify-between rounded-md border border-border/60 p-3 text-sm">
                      <div className="space-y-1">
                        <div className="font-medium">{task.title}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-2">
                          <span>{task.owner}</span>
                          <span>•</span>
                          <span>{task.due}</span>
                        </div>
                      </div>
                      <Badge
                        variant="secondary"
                        className={
                          task.priority === "High"
                            ? "bg-rose-100 text-rose-700"
                            : task.priority === "Medium"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-700"
                        }
                      >
                        {task.priority}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="col-span-1">
                <CardHeader className="pb-3">
                  <CardTitle>Campaign Performance</CardTitle>
                  <CardDescription>Leads and status by channel</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {campaignPerformance.map((campaign) => (
                    <div key={campaign.name} className="flex items-center justify-between rounded-md border border-border/60 p-3 text-sm">
                      <div className="space-y-1">
                        <div className="font-medium">{campaign.name}</div>
                        <div className="text-xs text-muted-foreground">{campaign.channel}</div>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-muted-foreground">{campaign.leads} leads</span>
                        <Badge
                          variant="secondary"
                          className={
                            campaign.status === "Active"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-800"
                          }
                        >
                          {campaign.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        )}

        <TabsContent value="properties" className="space-y-4">
          <PropertiesPage />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 grid-cols-1 xs:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            <Card className="col-span-1">
              <CardHeader>
                <CardTitle>Monthly Spending</CardTitle>
                <CardDescription>Your spending trends over the past year</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={spendingData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => `$${value}`} {...glassTooltipProps} />
                    <Bar dataKey="amount" fill="hsl(var(--primary))" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
              <CardFooter className="flex justify-between text-sm text-muted-foreground">
                <div>Average: $0</div>
                <div className="flex items-center">
                  <TrendingUp className="mr-1 h-4 w-4 text-green-500" />
                  <span>+0.0% YoY</span>
                </div>
              </CardFooter>
            </Card>

            <Card className="col-span-2">
              <CardHeader>
                <CardTitle>Income vs. Expenses</CardTitle>
                <CardDescription>Monthly comparison of income and expenses</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={incomeVsExpenseData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => `$${value}`} {...glassTooltipProps} />
                    <Legend />
                    <Line type="monotone" dataKey="income" stroke="hsl(var(--primary))" activeDot={{ r: 8 }} />
                    <Line type="monotone" dataKey="expenses" stroke="hsl(var(--muted-foreground))" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
              <CardFooter className="flex justify-between text-sm text-muted-foreground">
                <div>Average Savings: $0 per month</div>
                <div className="flex items-center">
                  <TrendingUp className="mr-1 h-4 w-4 text-green-500" />
                  <span>+0.0% YoY</span>
                </div>
              </CardFooter>
            </Card>
          </div>

          <div className="grid gap-4 grid-cols-1 xs:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            <Card className="col-span-1">
              <CardHeader>
                <CardTitle>Spending by Category</CardTitle>
                <CardDescription>Breakdown of your monthly expenses</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `$${value}`} {...glassTooltipProps} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
              <CardFooter className="flex justify-between text-sm text-muted-foreground">
                <div>Total Expenses: $0</div>
                <div className="flex items-center">
                  <TrendingDown className="mr-1 h-4 w-4 text-green-500" />
                  <span>-0.0% MoM</span>
                </div>
              </CardFooter>
            </Card>

            <Card className="col-span-2">
              <CardHeader>
                <CardTitle>Financial Insights</CardTitle>
                <CardDescription>Key metrics and recommendations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-lg p-3">
                      <div className="text-sm font-medium text-muted-foreground">Debt-to-Income Ratio</div>
                      <div className="mt-1 flex items-center">
                        <span className="text-2xl font-bold">0%</span>
                        <Badge className="ml-2 bg-green-100 text-green-800 hover:bg-green-200">Healthy</Badge>
                      </div>
                    </div>
                    <div className="rounded-lg p-3">
                      <div className="text-sm font-medium text-muted-foreground">Emergency Fund</div>
                      <div className="mt-1 flex items-center">
                        <span className="text-2xl font-bold">0 months</span>
                        <Badge className="ml-2 bg-amber-100 text-amber-800 hover:bg-amber-200">Almost There</Badge>
                      </div>
                    </div>
                    <div className="rounded-lg p-3">
                      <div className="text-sm font-medium text-muted-foreground">Savings Rate</div>
                      <div className="mt-1 flex items-center">
                        <span className="text-2xl font-bold">0%</span>
                        <Badge className="ml-2 bg-green-100 text-green-800 hover:bg-green-200">Excellent</Badge>
                      </div>
                    </div>
                    <div className="rounded-lg p-3">
                      <div className="text-sm font-medium text-muted-foreground">Investment Returns</div>
                      <div className="mt-1 flex items-center">
                        <span className="text-2xl font-bold">0.0%</span>
                        <Badge className="ml-2 bg-green-100 text-green-800 hover:bg-green-200">Above Average</Badge>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg p-4">
                    <h4 className="font-medium">Recommendations</h4>
                    <ul className="mt-2 space-y-2">
                      <li className="flex items-start">
                        <ArrowUp className="mr-2 h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span>
                          Increase your emergency fund by $2,400 to reach the recommended 6 months of expenses.
                        </span>
                      </li>
                      <li className="flex items-start">
                        <ArrowDown className="mr-2 h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
                        <span>Consider refinancing your mortgage to take advantage of lower interest rates.</span>
                      </li>
                      <li className="flex items-start">
                        <ArrowUp className="mr-2 h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span>Increase your retirement contributions by 2% to maximize employer match.</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium">PDF Reports Generator</h3>
              <p className="text-sm text-muted-foreground">Create professional PDF reports from your data</p>
            </div>
            <Button asChild>
              <a href="/reports">Open Reports Generator</a>
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Card
              className="cursor-pointer transition-shadow hover:shadow-none"
              onClick={openReportsGenerator}
              role="button"
              tabIndex={0}
              onKeyDown={cardKeyHandler}
            >
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Data Gathering
                </CardTitle>
                <CardDescription>Import data from various sources</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Connect to databases, APIs, upload CSV files, or enter data manually
                </p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer transition-shadow hover:shadow-none"
              onClick={openReportsGenerator}
              role="button"
              tabIndex={0}
              onKeyDown={cardKeyHandler}
            >
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Data Processing
                </CardTitle>
                <CardDescription>Transform and analyze your data</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Apply filters, aggregations, and custom transformations
                </p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer transition-shadow hover:shadow-none"
              onClick={openReportsGenerator}
              role="button"
              tabIndex={0}
              onKeyDown={cardKeyHandler}
            >
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  PDF Generation
                </CardTitle>
                <CardDescription>Create professional reports</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Generate branded PDFs with charts, tables, and custom layouts
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Get started with PDF report generation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <h4 className="font-medium">Recent Templates</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 border rounded cursor-pointer hover:bg-muted/60"
                      onClick={openReportsGenerator}
                      role="button"
                      tabIndex={0}
                      onKeyDown={cardKeyHandler}
                    >
                      <span className="text-sm">Financial Summary</span>
                      <Button size="sm" variant="outline">Use</Button>
                    </div>
                    <div className="flex items-center justify-between p-2 border rounded cursor-pointer hover:bg-muted/60"
                      onClick={openReportsGenerator}
                      role="button"
                      tabIndex={0}
                      onKeyDown={cardKeyHandler}
                    >
                      <span className="text-sm">Analytics Dashboard</span>
                      <Button size="sm" variant="outline">Use</Button>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="font-medium">Scheduled Reports</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 border rounded cursor-pointer hover:bg-muted/60"
                      onClick={openReportsGenerator}
                      role="button"
                      tabIndex={0}
                      onKeyDown={cardKeyHandler}
                    >
                      <span className="text-sm">Monthly Summary</span>
                      <Badge variant="secondary">Active</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 border rounded cursor-pointer hover:bg-muted/60"
                      onClick={openReportsGenerator}
                      role="button"
                      tabIndex={0}
                      onKeyDown={cardKeyHandler}
                    >
                      <span className="text-sm">Weekly Analytics</span>
                      <Badge variant="secondary">Active</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full" asChild>
                <a href="/reports">Go to PDF Reports Generator</a>
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Recent Notifications</h3>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                Mark All as Read
              </Button>
              <Button variant="outline" size="sm">
                Settings
              </Button>
            </div>
          </div>

          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>All Notifications</CardTitle>
              <CardDescription>
                You have {notifications.filter((n) => !n.read).length} unread notifications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[320px] pr-4">
                <div className="space-y-4">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`flex items-start p-3 rounded-lg ${notification.read ? "bg-background" : "bg-muted/30"}`}
                    >
                      <div className="flex-shrink-0 mr-3 mt-0.5">{getNotificationIcon(notification.type)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <h4 className={`font-medium ${notification.read ? "" : "font-semibold"}`}>
                            {notification.title}
                          </h4>
                          <span className="text-xs text-muted-foreground ml-2">
                            {format(new Date(notification.date), "MMM d")}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                        <div className="flex items-center mt-2">
                          <Badge className={`mr-2 ${getNotificationBadgeColor(notification.priority)}`}>
                            {notification.priority}
                          </Badge>
                          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
                            {notification.read ? "Mark as unread" : "Mark as read"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline">View All</Button>
              <Button variant="outline">Notification Settings</Button>
            </CardFooter>
          </Card>

          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Manage how you receive notifications</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-4">
                  <h4 className="font-medium">Notification Categories</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <AlertTriangle className="h-4 w-4 text-red-500 mr-2" />
                        <span>Security Alerts</span>
                      </div>
                      <Badge>Enabled</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <FileText className="h-4 w-4 text-amber-500 mr-2" />
                        <span>Bill Reminders</span>
                      </div>
                      <Badge>Enabled</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <AlertTriangle className="h-4 w-4 text-orange-500 mr-2" />
                        <span>Budget Alerts</span>
                      </div>
                      <Badge>Enabled</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Info className="h-4 w-4 text-blue-500 mr-2" />
                        <span>System Updates</span>
                      </div>
                      <Badge>Enabled</Badge>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="font-medium">Delivery Methods</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span>In-app Notifications</span>
                      <Badge>Enabled</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Email Notifications</span>
                      <Badge>Enabled</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Push Notifications</span>
                      <Badge className="bg-gray-100 text-gray-800">Disabled</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>SMS Notifications</span>
                      <Badge className="bg-gray-100 text-gray-800">Disabled</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full">Update Preferences</Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>

      <TransactionDialog open={isTransactionOpen} onOpenChange={setIsTransactionOpen} />

      <Dialog open={isAccountOpen} onOpenChange={setIsAccountOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Account</DialogTitle>
            <DialogDescription>Quickly add a new account to start tracking balances.</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleQuickAddAccount}>
            <div className="space-y-2">
              <Label htmlFor="account-name">Name</Label>
              <Input
                id="account-name"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="e.g., Checking"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="account-type">Type</Label>
              <Select value={accountType} onValueChange={(val) => setAccountType(val as AccountType)}>
                <SelectTrigger id="account-type" className="bg-background">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="checking">Checking</SelectItem>
                  <SelectItem value="savings">Savings</SelectItem>
                  <SelectItem value="credit">Credit</SelectItem>
                  <SelectItem value="investment">Investment</SelectItem>
                  <SelectItem value="crypto">Crypto</SelectItem>
                  <SelectItem value="loan">Loan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="account-balance">Starting Balance</Label>
              <Input
                id="account-balance"
                type="number"
                inputMode="decimal"
                value={accountBalance}
                onChange={(e) => setAccountBalance(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="account-institution">Institution</Label>
              <Input
                id="account-institution"
                value={accountInstitution}
                onChange={(e) => setAccountInstitution(e.target.value)}
                placeholder="Bank name (optional)"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="account-color">Color</Label>
              <Input
                id="account-color"
                type="color"
                value={accountColor}
                onChange={(e) => setAccountColor(e.target.value)}
                className="h-10"
              />
            </div>
            <DialogFooter>
              <Button variant="outline" type="button" onClick={() => setIsAccountOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Add Account</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

