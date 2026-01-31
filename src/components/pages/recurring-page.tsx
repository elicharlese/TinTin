"use client"

import type React from "react"

import Link from "next/link"
import { useState, useMemo } from "react"
import { ChevronLeft, ChevronRight, Info, Calendar, List, BarChart3 } from "lucide-react"
import { format, addMonths, subMonths, startOfMonth } from "date-fns"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { RecurringTransactionDialog } from "@/components/forms/recurring-transaction-dialog"
import { RecurringTransactionItem } from "@/components/recurring-transaction-item"
import { RecurringCalendar } from "@/components/recurring-calendar"
import { type RecurringTransaction, useRecurringStore, useRecurringSummary } from "@/hooks/use-recurring-store"
import { useFormatters } from "@/hooks/use-formatters"

export function RecurringPage() {
  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(new Date()))
  const [activeTab, setActiveTab] = useState("recurring")
  const [viewMode, setViewMode] = useState("list")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedTransaction, setSelectedTransaction] = useState<RecurringTransaction | undefined>(undefined)
  const { recurringTransactions, updateRecurringTransaction } = useRecurringStore()
  const { formatCurrency } = useFormatters()
  const summary = useRecurringSummary()

  const handlePrevMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1))
  }

  const handleNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1))
  }

  const handleEditTransaction = (transaction: RecurringTransaction) => {
    setSelectedTransaction(transaction)
    setDialogOpen(true)
  }

  const handleDialogClose = () => {
    setDialogOpen(false)
    setSelectedTransaction(undefined)
  }

  const upcomingTransactions = useMemo(
    () =>
      recurringTransactions
        .filter((t) => t.isActive)
        .sort((a, b) => a.nextDate.getTime() - b.nextDate.getTime()),
    [recurringTransactions],
  )

  const connectedAccounts = useMemo(
    () => new Set(recurringTransactions.map((t) => t.account).filter(Boolean)).size,
    [recurringTransactions],
  )

  const activeCount = useMemo(() => recurringTransactions.filter((t) => t.isActive).length, [recurringTransactions])
  const pausedCount = useMemo(() => recurringTransactions.filter((t) => !t.isActive).length, [recurringTransactions])
  const reviewCount = useMemo(
    () => recurringTransactions.filter((t) => t.amount >= 1000 && t.type === "expense").length,
    [recurringTransactions],
  )

  const monthlySnapshot = [
    {
      title: "Net cash after auto-pay",
      value: formatCurrency(summary.income - summary.expenses - summary.creditCards),
      meta: "Projected after all scheduled payments",
    },
    {
      title: "Auto-pay load",
      value: `${upcomingTransactions.length} due`,
      meta: "Over the next 30 days",
    },
    {
      title: "Connected accounts",
      value: connectedAccounts || 0,
      meta: "Feeding these recurring items",
    },
  ]

  const handleMoveTransaction = (transaction: RecurringTransaction, newDate: Date) => {
    const normalizedDate = new Date(newDate)
    normalizedDate.setHours(0, 0, 0, 0)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const msInDay = 1000 * 60 * 60 * 24
    const daysUntilNext = Math.max(0, Math.round((normalizedDate.getTime() - today.getTime()) / msInDay))
    updateRecurringTransaction(transaction.id, {
      nextDate: normalizedDate,
      daysUntilNext,
    })
  }

  const renderRecurringView = () => (
    <>
      {viewMode === "list" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <h2 className="text-lg font-medium flex items-center gap-2">
              <ChevronDown className="h-5 w-5" />
              Upcoming
            </h2>
            <div className="grid grid-cols-4 gap-4 text-sm text-gray-500 w-full md:w-3/4 max-md:hidden">
              <div>Date</div>
              <div>Payment Account</div>
              <div>Category</div>
              <div className="text-right">Amount</div>
            </div>
          </div>

          {upcomingTransactions.map((transaction) => (
            <RecurringTransactionItem key={transaction.id} transaction={transaction} onEdit={handleEditTransaction} />
          ))}
        </div>
      ) : (
        <RecurringCalendar
          transactions={recurringTransactions}
          currentMonth={currentMonth}
          onMoveTransaction={handleMoveTransaction}
          onSelectTransaction={handleEditTransaction}
        />
      )}
    </>
  )

  const renderMonthlyView = () => (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {monthlySnapshot.map((snapshot) => (
          <Card key={snapshot.title} className="border-border/40 shadow-lg shadow-black/5">
            <CardContent className="p-5 space-y-2">
              <p className="text-sm text-muted-foreground">{snapshot.title}</p>
              <p className="text-3xl font-semibold">{snapshot.value}</p>
              <p className="text-xs text-muted-foreground">{snapshot.meta}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="rounded-2xl border border-border/40 bg-card/60 backdrop-blur p-6 shadow-inner">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Timeline</p>
            <h3 className="text-lg font-semibold">Next auto-pays</h3>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setViewMode("list")}>
              List view
            </Button>
            <Button variant="outline" size="sm" onClick={() => setViewMode("calendar")}>
              Open calendar
            </Button>
          </div>
        </div>

        <div className="mt-6">
          {upcomingTransactions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border/50 bg-background/60 p-4 text-sm text-muted-foreground text-center">
              No autopays scheduled yet.
            </div>
          ) : viewMode === "list" ? (
            <div className="grid gap-4 md:grid-cols-2">
              {upcomingTransactions.slice(0, 6).map((transaction) => (
                <div
                  key={transaction.id}
                  className="rounded-2xl border border-border/40 px-4 py-3 hover:border-primary/60 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{transaction.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(transaction.nextDate, "EEE, MMM d")} • {transaction.account || "Not selected"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(transaction.amount)}</p>
                      <p className="text-xs text-muted-foreground capitalize">{transaction.frequency}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <RecurringCalendar
              transactions={recurringTransactions}
              currentMonth={currentMonth}
              onMoveTransaction={handleMoveTransaction}
              onSelectTransaction={handleEditTransaction}
            />
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border/40 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground">Auto-pay health</p>
              <h4 className="font-semibold text-lg">Status overview</h4>
            </div>
            <Badge variant="outline" className="text-xs">
              {activeCount} tracked
            </Badge>
          </div>
          <div className="space-y-3">
            {[
              { label: "On track", value: activeCount, color: "bg-emerald-500" },
              { label: "Needs review", value: reviewCount, color: "bg-amber-500" },
              { label: "Paused", value: pausedCount, color: "bg-rose-500" },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>{item.label}</span>
                  <span>{item.value}</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className={`${item.color} h-2 rounded-full`}
                    style={{
                      width: `${Math.min(100, (item.value / Math.max(1, recurringTransactions.length)) * 100)}%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-border/40 p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Source coverage</p>
              <h4 className="font-semibold text-lg">Platforms feeding TinTin</h4>
            </div>
          </div>
          <div className="space-y-3">
            {["Checking", "Savings", "Credit"].map((source) => {
              const count = recurringTransactions.filter((t) => (t.account || "").includes(source)).length
              return (
                <div key={source} className="flex items-center justify-between border border-border/30 rounded-xl px-4 py-3">
                  <div>
                    <p className="font-medium">{source}</p>
                    <p className="text-xs text-muted-foreground">Autopays linked</p>
                  </div>
                  <span className="text-lg font-semibold">{count}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )

  const renderAllRecurringView = () => (
    <div className="rounded-2xl border border-border/40 bg-card/60 backdrop-blur">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 px-6 py-4 border-b border-border/40">
        <div>
          <p className="text-sm text-muted-foreground">Directory</p>
          <h3 className="text-lg font-semibold">Every recurring item connected to TinTin</h3>
        </div>
        <Link href="/accounts">
          <Button variant="outline" size="sm">Manage linked accounts</Button>
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-separate border-spacing-y-2 px-4">
          <thead className="text-xs text-muted-foreground uppercase tracking-wider">
            <tr>
              <th className="text-left px-6">Name</th>
              <th className="text-left">Next date</th>
              <th className="text-left">Frequency</th>
              <th className="text-left">Account</th>
              <th className="text-right pr-6">Amount</th>
              <th className="text-right pr-6">Status</th>
            </tr>
          </thead>
          <tbody>
            {recurringTransactions.map((transaction) => (
              <tr key={transaction.id}>
                <td className="px-6">
                  <div className="rounded-2xl border border-border/40 bg-background/60 px-4 py-3 shadow-sm flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium">{transaction.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">{transaction.type}</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleEditTransaction(transaction)}>
                      Manage
                    </Button>
                  </div>
                </td>
                <td>{format(transaction.nextDate, "MMM d")}</td>
                <td className="capitalize">{transaction.frequency}</td>
                <td>{transaction.account || "Not selected"}</td>
                <td className="text-right font-medium">
                  {formatCurrency(transaction.amount)}
                </td>
                <td className="text-right pr-6">
                  <Badge variant={transaction.isActive ? "default" : "outline"} className="text-xs">
                    {transaction.isActive ? "Active" : "Paused"}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 space-y-6">
      {/* Top Navigation */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Choose a time horizon</p>
          <Tabs defaultValue="recurring" className="mt-2 w-fit" onValueChange={setActiveTab}>
            <TabsList className="flex flex-wrap gap-2 rounded-xl border border-border/40 bg-muted/20 px-1.5 py-1 shadow-sm">
              <TabsTrigger
                value="recurring"
                className="rounded-md px-4 py-2 text-sm font-medium text-emerald-800 data-[state=active]:bg-background data-[state=active]:shadow data-[state=active]:text-emerald-900 hover:text-emerald-900"
              >
                Recurring
              </TabsTrigger>
              <TabsTrigger
                value="monthly"
                className="rounded-md px-4 py-2 text-sm font-medium text-emerald-800 data-[state=active]:bg-background data-[state=active]:shadow data-[state=active]:text-emerald-900 hover:text-emerald-900"
              >
                Monthly
              </TabsTrigger>
              <TabsTrigger
                value="all"
                className="rounded-md px-4 py-2 text-sm font-medium text-emerald-800 data-[state=active]:bg-background data-[state=active]:shadow data-[state=active]:text-emerald-900 hover:text-emerald-900"
              >
                All recurring
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="text-sm">
            Filters
          </Button>
          <Button
            variant="default"
            size="sm"
            className="text-sm bg-primary hover:bg-primary/90 text-primary-foreground"
            onClick={() => {
              setSelectedTransaction(undefined)
              setDialogOpen(true)
            }}
          >
            Manage recurring
          </Button>
        </div>
      </div>

      {/* Month Navigation */}
      <div className="flex flex-col gap-4 rounded-3xl border border-border/40 bg-card/40 px-4 py-4 shadow-inner shadow-black/5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Current cycle</p>
          <h1 className="text-3xl font-semibold tracking-tight">{format(currentMonth, "MMMM yyyy")}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-2xl border border-border/40 bg-background/60 p-1">
            <Button variant="ghost" size="icon" onClick={handlePrevMonth} className="rounded-xl">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleNextMonth} className="rounded-xl">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          {activeTab === "recurring" && (
            <div className="flex rounded-2xl border border-border/50 bg-background/30 p-1">
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "rounded-lg px-4 text-sm font-medium",
                  viewMode === "list"
                    ? "bg-primary/20 text-primary border border-primary/40 shadow-sm"
                    : "text-muted-foreground hover:text-primary"
                )}
                onClick={() => setViewMode("list")}
              >
                <List className="h-4 w-4 mr-1" />
                List
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "rounded-lg px-4 text-sm font-medium",
                  viewMode === "calendar"
                    ? "bg-primary/20 text-primary border border-primary/40 shadow-sm"
                    : "text-muted-foreground hover:text-primary"
                )}
                onClick={() => setViewMode("calendar")}
              >
                <Calendar className="h-4 w-4 mr-1" />
                Calendar
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Income Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-medium">Income</h3>
                <Info className="h-4 w-4 text-gray-400" />
              </div>
              <span className="text-gray-500">{formatCurrency(summary.income)} total</span>
            </div>
            <div className="text-sm text-blue-500 mb-2">Add recurring income</div>
            <Progress value={0} className="h-2 mb-2" />
            <div className="flex justify-between text-sm">
              <span>{formatCurrency(summary.incomePaid)} paid</span>
              <span>{formatCurrency(summary.incomeRemaining)} remaining</span>
            </div>
          </CardContent>
        </Card>

        {/* Expenses Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-medium">Expenses</h3>
                <Info className="h-4 w-4 text-gray-400" />
              </div>
              <span className="text-gray-500">{formatCurrency(summary.expenses)} total</span>
            </div>
            <Progress value={0} className="h-2 mb-2" />
            <div className="flex justify-between text-sm">
              <span>{formatCurrency(summary.expensesPaid)} paid</span>
              <span>{formatCurrency(summary.expensesRemaining)} remaining</span>
            </div>
          </CardContent>
        </Card>

        {/* Credit Cards Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-medium">Credit cards</h3>
                <Info className="h-4 w-4 text-gray-400" />
              </div>
              <span className="text-gray-500">{formatCurrency(summary.creditCards)} total</span>
            </div>
            <Progress value={0} className="h-2 mb-2" />
            <div className="flex justify-between text-sm">
              <span>{formatCurrency(summary.creditCardsPaid)} paid</span>
              <span>{formatCurrency(summary.creditCardsRemaining)} remaining</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {activeTab === "recurring" && renderRecurringView()}
      {activeTab === "monthly" && renderMonthlyView()}
      {activeTab === "all" && renderAllRecurringView()}

      {/* Summary Section */}
      <Card className="rounded-2xl border border-border/40 bg-card/50">
        <CardContent className="p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-sm text-muted-foreground">Upcoming</div>
              <div className="text-2xl font-semibold">Total outlook</div>
            </div>
            <div className="grid gap-4 text-right sm:grid-cols-3">
              <div className="rounded-2xl border border-border/40 bg-background/50 px-4 py-3">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Income</div>
                <div className="text-xl font-semibold">{formatCurrency(summary.income)}</div>
              </div>
              <div className="rounded-2xl border border-border/40 bg-background/50 px-4 py-3">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Credit cards</div>
                <div className="text-xl font-semibold">{formatCurrency(summary.creditCards)}</div>
              </div>
              <div className="rounded-2xl border border-border/40 bg-background/50 px-4 py-3">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Expenses</div>
                <div className="text-xl font-semibold">{formatCurrency(summary.expenses)}</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <RecurringTransactionDialog
        open={dialogOpen}
        onOpenChange={handleDialogClose}
        transaction={selectedTransaction}
      />
    </div>
  )
}

function ChevronDown(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

