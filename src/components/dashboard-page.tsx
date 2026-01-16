"use client"
import { useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RecentTransactions } from "@/components/recent-transactions"
import { AccountsSummary } from "@/components/accounts-summary"
import { BudgetProgress } from "@/components/budget-progress"
import { GoalsSummary } from "@/components/goals-summary"
import { PropertiesPage } from "@/components/properties-page"
import { useAuth } from "@/hooks/use-auth"
import { useBudgetStore } from "@/hooks/use-budget-store"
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
  Download,
  FileText,
  Info,
  PiggyBank,
  Plus,
  Printer,
  Share2,
  Target,
  TrendingDown,
  TrendingUp,
  Upload,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Input } from "@/components/ui/input"
import { format, subDays, startOfMonth, endOfMonth, subMonths } from "date-fns"

export function DashboardPage() {
  const { user } = useAuth()
  const { transactions, accounts, categories } = useBudgetStore()
  const hasCorporateAccess = user?.plan === "Corporate" || user?.plan === "TinTin"
  const hasFamilyAccess = user?.plan === "Family" || user?.plan === "TinTin"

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
    return transactions.filter((transaction) => {
      const date = new Date(transaction.date)
      return date >= currentMonthRange.start && date <= currentMonthRange.end
    })
  }, [transactions, currentMonthRange])

  const totalBalance = useMemo(() => accounts.reduce((sum, account) => sum + account.balance, 0), [accounts])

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
          color: category?.color ?? "#8884d8",
        }
      })
      .sort((a, b) => b.value - a.value)
  }, [currentMonthTransactions, categories])

  const cashFlowData = incomeVsExpenseData

  // Sample data for reports
  const monthlyReports: any[] = []

  const quarterlyReports: any[] = []

  // Sample data for notifications
  const notifications = [
    {
      id: "notif-1",
      title: "Unusual spending detected",
      message: "We noticed a large transaction of $523.45 at Electronics Store",
      date: subDays(new Date(), 0).toISOString(),
      type: "alert",
      priority: "high",
      read: false,
    },
    {
      id: "notif-2",
      title: "Bill due tomorrow",
      message: "Your electricity bill of $142.50 is due tomorrow",
      date: subDays(new Date(), 1).toISOString(),
      type: "bill",
      priority: "medium",
      read: false,
    },
    {
      id: "notif-3",
      title: "Budget alert",
      message: "You've reached 90% of your dining out budget for this month",
      date: subDays(new Date(), 2).toISOString(),
      type: "budget",
      priority: "medium",
      read: true,
    },
    {
      id: "notif-4",
      title: "New feature available",
      message: "Try our new investment tracking feature to monitor your portfolio",
      date: subDays(new Date(), 3).toISOString(),
      type: "system",
      priority: "low",
      read: false,
    },
    {
      id: "notif-5",
      title: "Account linked successfully",
      message: "Your Chase checking account has been successfully linked",
      date: subDays(new Date(), 5).toISOString(),
      type: "system",
      priority: "low",
      read: true,
    },
    {
      id: "notif-6",
      title: "Savings goal reached",
      message: "Congratulations! You've reached your emergency fund goal of $10,000",
      date: subDays(new Date(), 7).toISOString(),
      type: "goal",
      priority: "medium",
      read: true,
    },
  ]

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

  return (
    <div className="flex-1 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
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
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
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

            <Card>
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

            <Card>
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

<div className="flex justify-between text-sm">
  <span>Growth Rate</span>
  <span className="font-medium">{formatCurrency(cashFlowData.reduce((acc, curr) => acc + curr.amount, 0))}</span>
</div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button variant="outline" className="w-full">
                        <Download className="mr-2 h-4 w-4" />
                        Export Report
                      </Button>
                    </CardFooter>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Annual Statistics</CardTitle>
                      <CardDescription>2023 Year-End Summary</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="text-center">
                            <div className="text-2xl font-bold text-green-600">$487,650</div>
                            <div className="text-sm text-muted-foreground">Total Revenue</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-red-600">$321,890</div>
                            <div className="text-sm text-muted-foreground">Total Expenses</div>
                          </div>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>YoY Growth</span>
                          <span className="font-medium">+18.3%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Net Profit</span>
                          <span className="font-medium">$165,760</span>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button variant="outline" className="w-full">
                        <Download className="mr-2 h-4 w-4" />
                        Export Annual Report
                      </Button>
                    </CardFooter>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="rnd" className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>R&D Advice</CardTitle>
                      <CardDescription>Expert recommendations for research initiatives</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/20">
                          <h4 className="font-medium text-blue-900 dark:text-blue-100">AI Integration Strategy</h4>
                          <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                            Consider implementing machine learning models for predictive analytics in your R&D pipeline.
                          </p>
                        </div>
                        <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950/20">
                          <h4 className="font-medium text-green-900 dark:text-green-100">Blockchain Research</h4>
                          <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                            Explore decentralized research collaboration platforms for cross-institutional projects.
                          </p>
                        </div>
                        <div className="p-4 rounded-lg bg-purple-50 dark:bg-purple-950/20">
                          <h4 className="font-medium text-purple-900 dark:text-purple-100">Sustainability Focus</h4>
                          <p className="text-sm text-purple-700 dark:text-purple-300 mt-1">
                            Invest in green technology research to align with emerging environmental regulations.
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Project Kanban</CardTitle>
                      <CardDescription>Visualize R&D workflow and progress</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <h4 className="font-medium text-sm">To Do</h4>
                          <div className="space-y-2">
                            <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800 text-sm">
                              AI Model Training
                            </div>
                            <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800 text-sm">
                              Data Pipeline Setup
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <h4 className="font-medium text-sm">In Progress</h4>
                          <div className="space-y-2">
                            <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20 text-sm">
                              Prototype Development
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <h4 className="font-medium text-sm">Done</h4>
                          <div className="space-y-2">
                            <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950/20 text-sm">
                              Research Planning
                            </div>
                            <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950/20 text-sm">
                              Team Assembly
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button variant="outline" className="w-full">
                        Manage Projects
                      </Button>
                    </CardFooter>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="allocations" className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-medium">Budget Allocations</h3>
                    <p className="text-sm text-muted-foreground">View allocations by methodology</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">Waterfall</Button>
                    <Button variant="outline" size="sm">Agile</Button>
                    <Button variant="outline" size="sm">Gantt</Button>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Department Breakdown</CardTitle>
                      <CardDescription>Allocations by organizational units</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span>Engineering</span>
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div className="bg-blue-600 h-2 rounded-full" style={{ width: '45%' }}></div>
                            </div>
                            <span className="text-sm font-medium">$225,000</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Marketing</span>
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div className="bg-green-600 h-2 rounded-full" style={{ width: '30%' }}></div>
                            </div>
                            <span className="text-sm font-medium">$150,000</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Sales</span>
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div className="bg-purple-600 h-2 rounded-full" style={{ width: '25%' }}></div>
                            </div>
                            <span className="text-sm font-medium">$125,000</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Employee Breakdown</CardTitle>
                      <CardDescription>Individual allocation details</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="font-medium">Sarah Johnson</div>
                            <div className="text-sm text-muted-foreground">Senior Engineer</div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">$95,000</div>
                            <div className="text-sm text-green-600">+5.2%</div>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="font-medium">Mike Chen</div>
                            <div className="text-sm text-muted-foreground">Product Manager</div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">$88,000</div>
                            <div className="text-sm text-green-600">+3.8%</div>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="font-medium">Lisa Rodriguez</div>
                            <div className="text-sm text-muted-foreground">Marketing Lead</div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">$76,000</div>
                            <div className="text-sm text-green-600">+4.1%</div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </TabsContent>
        )}

        
      </Tabs>
    </div>
  )
}

