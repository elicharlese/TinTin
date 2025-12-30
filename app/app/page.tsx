"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { RecentTransactions } from "@/components/recent-transactions"
import { AccountsSummary } from "@/components/accounts-summary"
import { BudgetProgress } from "@/components/budget-progress"
import { GoalsSummary } from "@/components/goals-summary"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  AlertTriangle,
  Bell,
  CheckCircle,
  CreditCard,
  DollarSign,
  Download,
  LineChart,
  PieChart as PieChartIcon,
  PiggyBank,
  Printer,
  Share2,
  TrendingDown,
  TrendingUp,
} from "lucide-react"
import { format } from "date-fns"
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
  const router = useRouter()

  const analyticsHighlights: { title: string; value: string; subtext: string; trend: string; trendDirection: "up" | "down" }[] =
    []

  const cashFlowData: { month: string; income: number; expenses: number }[] = []

  const categoryBreakdown: { name: string; value: number; color: string }[] = []

  const upcomingSubscriptions: { id: string; name: string; amount: number; due: string; impact: string }[] = []

  const monthlyReports: { id: string; title: string; ready: boolean; size: string; generatedAt: string }[] = []

  const scheduledReports: { id: string; title: string; cadence: string; nextRun: string; status: string }[] = []

  const notifications: {
    id: string
    title: string
    message: string
    date: string
    type: "alert" | "bill" | "budget" | "system"
    priority: "high" | "medium" | "low"
    read: boolean
  }[] = []

  const getNotificationIcon = (type: (typeof notifications)[number]["type"]) => {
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

  // Redirect unauthenticated users to welcome page
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/")
    }
  }, [isAuthenticated, isLoading, router])

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  // If not authenticated, don't render anything (will redirect)
  if (!isAuthenticated) {
    return null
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
                <div className="text-2xl font-bold">$0.00</div>
                <p className="text-xs text-muted-foreground">Connect an account to populate balances</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Spending</CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$0.00</div>
                <p className="text-xs text-muted-foreground">No spending recorded yet</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Investments</CardTitle>
                <LineChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$0.00</div>
                <p className="text-xs text-muted-foreground">Add portfolios to track performance</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Budget Remaining</CardTitle>
                <PiggyBank className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$0.00</div>
                <p className="text-xs text-muted-foreground">Create a budget to track progress</p>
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
              <Card className="md:col-span-2 lg:col-span-4 border-dashed border border-border/60">
                <CardHeader className="pb-2">
                  <CardTitle>No analytics highlights yet</CardTitle>
                  <CardDescription>Connect accounts or upload data to see trend cards.</CardDescription>
                </CardHeader>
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
                  <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 bg-card/70 text-center text-sm text-muted-foreground">
                    No cash flow data yet. Add transactions to see monthly trends.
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
                  <div className="flex h-48 w-full items-center justify-center rounded-2xl border border-dashed border-border/60 bg-card/70 text-sm text-muted-foreground">
                    Categorize expenses to visualize your spending mix.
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
                <div className="md:col-span-2 lg:col-span-4 rounded-2xl border border-dashed border-border/60 p-6 text-center text-sm text-muted-foreground">
                  No recurring spend detected. Add recurring bills to track upcoming cash outflows.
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
              <Button variant="outline" size="sm">
                <Printer className="mr-2 h-4 w-4" />
                Print
              </Button>
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Download all
              </Button>
              <Button variant="outline" size="sm">
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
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
                    <Button variant="outline" size="sm" className="rounded-full px-4">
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
                  <CardTitle>Scheduled Reports</CardTitle>
                  <CardDescription>Automations that deliver to your inbox</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {scheduledReports.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border/60 p-4 text-center">
                      <p className="text-sm text-muted-foreground mb-3">No automations scheduled.</p>
                      <Button variant="outline" size="sm" className="rounded-full px-4">
                        Create schedule
                      </Button>
                    </div>
                  ) : (
                    scheduledReports.map((report) => (
                      <div key={report.id} className="rounded-lg border border-border/40 p-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-sm">{report.title}</h4>
                          <Badge variant="outline">{report.status}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {report.cadence} · Next run {report.nextRun}
                        </p>
                      </div>
                    ))
                  )}
                </CardContent>
                <CardFooter>
                  <Button variant="outline" className="w-full">
                    Manage schedule
                  </Button>
                </CardFooter>
              </Card>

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
                {notifications.filter((n) => !n.read).length} unread · tuned for high-signal alerts
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline">
                Mark all read
              </Button>
              <Button size="sm" variant="outline">
                Notification settings
              </Button>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Stay on top of important financial moments</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[360px] pr-4">
                <div className="space-y-4">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`rounded-xl border border-border/50 p-4 ${
                        notification.read ? "bg-card/60" : "bg-primary/5"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="rounded-full bg-background p-2">{getNotificationIcon(notification.type)}</div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold">{notification.title}</h4>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(notification.date), "MMM d")}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">{notification.message}</p>
                          <div className="flex items-center gap-2 pt-2">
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
                              <Button size="sm" variant="ghost" className="h-7 px-2 text-xs">
                                Mark unread
                              </Button>
                            ) : (
                              <Button size="sm" variant="outline" className="h-7 px-2 text-xs">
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
                  <Badge variant="success">Enabled</Badge>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border/50 p-3">
                  <div>
                    <p className="font-medium">Email</p>
                    <p className="text-muted-foreground">Daily digest & escalations</p>
                  </div>
                  <Badge variant="success">Enabled</Badge>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border/50 p-3">
                  <div>
                    <p className="font-medium">Push</p>
                    <p className="text-muted-foreground">Mobile app notifications</p>
                  </div>
                  <Badge variant="outline">Paused</Badge>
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
                <Button variant="outline" className="w-full">
                  Configure rules
                </Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
