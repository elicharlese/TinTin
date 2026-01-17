"use client"

import { useMemo, useState } from "react"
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
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  useDroppable,
} from "@dnd-kit/core"
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Calendar, Filter, Grid3X3, List, Search, TrendingUp, AlertTriangle, CheckCircle, Clock, DollarSign } from "lucide-react"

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
  priority?: 'low' | 'medium' | 'high'
  status?: 'on-track' | 'warning' | 'over-budget'
  categoryId: string
}

type ViewType = 'board' | 'list' | 'timeline'
type SortOption = 'name' | 'spent' | 'remaining' | 'percentage'
type FilterOption = 'all' | 'on-track' | 'warning' | 'over-budget'

const isSameDay = (first: Date, second: Date) =>
  first.getFullYear() === second.getFullYear() &&
  first.getMonth() === second.getMonth() &&
  first.getDate() === second.getDate()

export function BudgetTodayBoard() {
  const { transactions, budgets, budgetPeriods, categories } = useBudgetStore()
  const today = startOfDay(new Date())

  // View and interaction state
  const [viewType, setViewType] = useState<ViewType>('board')
  const [sortBy, setSortBy] = useState<SortOption>('remaining')
  const [filterBy, setFilterBy] = useState<FilterOption>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeBudget, setActiveBudget] = useState<BudgetSummary | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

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
    if (!activePeriod?.startDate || !activePeriod?.endDate) return []

    const range = {
      start: parseISO(activePeriod.startDate),
      end: parseISO(activePeriod.endDate),
    }

    return transactions.filter((transaction) => {
      if (!transaction.date) return false
      try {
        const transactionDate = parseISO(transaction.date)
        if (Number.isNaN(transactionDate.getTime())) return false
        return isWithinInterval(transactionDate, range)
      } catch {
        return false
      }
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
      const isOverBudget = spent > budget.amount

      // Determine priority and status based on spending patterns
      let priority: 'low' | 'medium' | 'high' = 'low'
      let status: 'on-track' | 'warning' | 'over-budget' = 'on-track'

      if (isOverBudget) {
        priority = 'high'
        status = 'over-budget'
      } else if (percentage > 80) {
        priority = 'medium'
        status = 'warning'
      }

      summaries.push({
        id: budget.id,
        name: category.name,
        color: category.color,
        spent,
        amount: budget.amount,
        remaining,
        percentage,
        isOverBudget,
        priority,
        status,
        categoryId: category.id,
      })
    })

    return summaries
  }, [activePeriod.id, belongsToCategory, budgets, categoryMap, periodTransactions])

  // Filtered and sorted budget summaries
  const filteredAndSortedSummaries = useMemo(() => {
    let filtered = budgetSummaries.filter(summary => {
      if (filterBy === 'all') return true
      return summary.status === filterBy
    })

    if (searchQuery) {
      filtered = filtered.filter(summary =>
        summary.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name)
        case 'spent':
          return b.spent - a.spent
        case 'remaining':
          return b.remaining - a.remaining
        case 'percentage':
          return b.percentage - a.percentage
        default:
          return 0
      }
    })
  }, [budgetSummaries, filterBy, searchQuery, sortBy])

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

  // Drag and drop handlers
  const handleDragStart = (event: any) => {
    const { active } = event
    const budget = filteredAndSortedSummaries.find(b => b.id === active.id)
    setActiveBudget(budget || null)
  }

  const handleDragEnd = (event: any) => {
    setActiveBudget(null)
    // For now, just reordering within the same view
    // Could extend to move between status columns in the future
  }

  const showEmptyState = !budgets.length && !transactions.length

  // Helper functions for status columns
  const statusColumns = [
    { id: 'on-track', title: 'On Track', color: 'bg-green-50 border-green-200', icon: CheckCircle },
    { id: 'warning', title: 'Warning', color: 'bg-yellow-50 border-yellow-200', icon: AlertTriangle },
    { id: 'over-budget', title: 'Over Budget', color: 'bg-red-50 border-red-200', icon: TrendingUp },
  ]

  const groupedBudgets = statusColumns.map(column => ({
    ...column,
    budgets: filteredAndSortedSummaries.filter(budget => budget.status === column.id)
  }))

  // Droppable column component
  function DroppableColumn({ id, children }: { id: string; children: React.ReactNode }) {
    const { setNodeRef } = useDroppable({ id })
    return <div ref={setNodeRef} data-column-id={id}>{children}</div>
  }

  // Sortable budget card component
  function SortableBudgetCard({ budget }: { budget: BudgetSummary }) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: budget.id })
    const style: React.CSSProperties = {
      transform: CSS.Transform.toString(transform),
      transition,
    }

    const StatusIcon = statusColumns.find(col => col.id === budget.status)?.icon || CheckCircle

    return (
      <Card
        ref={setNodeRef}
        style={style}
        className={`cursor-pointer transition-all duration-200 hover:shadow-md border-l-4 ${
          isDragging ? "opacity-50 rotate-2 shadow-lg" : "opacity-100"
        } ${
          budget.status === 'on-track' ? 'border-l-green-500' :
          budget.status === 'warning' ? 'border-l-yellow-500' :
          'border-l-red-500'
        }`}
        {...attributes}
        {...listeners}
      >
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <StatusIcon className={`h-4 w-4 ${
                budget.status === 'on-track' ? 'text-green-600' :
                budget.status === 'warning' ? 'text-yellow-600' :
                'text-red-600'
              }`} />
              <h4 className="font-semibold text-sm">{budget.name}</h4>
            </div>
            <Badge variant="outline" className={`text-xs ${
              budget.priority === 'high' ? 'border-red-300 text-red-700' :
              budget.priority === 'medium' ? 'border-yellow-300 text-yellow-700' :
              'border-green-300 text-green-700'
            }`}>
              {budget.priority?.toUpperCase()}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Spent</span>
            <span className="font-medium">{currency(budget.spent)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Budget</span>
            <span className="font-medium">{currency(budget.amount)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Remaining</span>
            <span className={`font-medium ${budget.remaining < 0 ? 'text-red-600' : 'text-green-600'}`}>
              {currency(budget.remaining)}
            </span>
          </div>
          <Progress value={Math.min(budget.percentage, 100)} className="h-2" />
          <div className="text-xs text-muted-foreground text-center">
            {budget.percentage.toFixed(1)}% used
          </div>
        </CardContent>
      </Card>
    )
  }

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
    <div className="space-y-6">
      {/* Header with controls */}
      <div className="flex flex-col gap-4 rounded-3xl border border-border/40 bg-gradient-to-b from-primary/10 via-background to-background p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Budget Dashboard</p>
            <p className="text-2xl font-semibold text-foreground">Track Your Spending</p>
          </div>
          <BudgetPopout size="sm" variant="secondary" />
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white/10 p-4 shadow-sm shadow-primary/5">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Daily Budget</p>
            <p className="text-xl font-semibold">{currency(dailyBudget)}</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-4 shadow-sm shadow-primary/5">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Available Today</p>
            <p className={`text-xl font-semibold ${availableToSpend < 0 ? "text-red-500" : "text-green-600"}`}>
              {currency(availableToSpend)}
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 p-4 shadow-sm shadow-primary/5">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Spent Today</p>
            <p className="text-xl font-semibold">{currency(spentToday)}</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-4 shadow-sm shadow-primary/5">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Total Excess</p>
            <p className={`text-xl font-semibold ${excessTotal < 0 ? "text-red-500" : "text-green-600"}`}>
              {currency(excessTotal)}
            </p>
          </div>
        </div>
      </div>

      {/* View Tabs */}
      <Tabs value={viewType} onValueChange={(value) => setViewType(value as ViewType)} className="w-full">
        <div className="flex flex-col gap-4">
          {/* Controls */}
          <div className="flex flex-col gap-3 rounded-2xl border border-border/40 bg-background/80 p-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="board" className="flex items-center gap-2">
                <Grid3X3 className="h-4 w-4" />
                Board
              </TabsTrigger>
              <TabsTrigger value="list" className="flex items-center gap-2">
                <List className="h-4 w-4" />
                List
              </TabsTrigger>
              <TabsTrigger value="timeline" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Timeline
              </TabsTrigger>
            </TabsList>

            {/* Search and Filters */}
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search budgets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="flex gap-2">
                <Select value={filterBy} onValueChange={(value) => setFilterBy(value as FilterOption)}>
                  <SelectTrigger className="w-[140px]">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="on-track">On Track</SelectItem>
                    <SelectItem value="warning">Warning</SelectItem>
                    <SelectItem value="over-budget">Over Budget</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="name">Name</SelectItem>
                    <SelectItem value="spent">Spent</SelectItem>
                    <SelectItem value="remaining">Remaining</SelectItem>
                    <SelectItem value="percentage">Usage %</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Tab Content */}
          <TabsContent value="board" className="mt-0">
            <DndContext
              sensors={sensors}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              collisionDetection={closestCorners}
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {groupedBudgets.map((column) => (
                  <div key={column.id} className={`rounded-2xl border-2 p-4 ${column.color}`}>
                    <div className="flex items-center gap-2 mb-4">
                      <column.icon className="h-5 w-5" />
                      <h3 className="font-semibold">{column.title}</h3>
                      <Badge variant="secondary">{column.budgets.length}</Badge>
                    </div>
                    <DroppableColumn id={column.id}>
                      <div className="space-y-3 min-h-[400px]">
                        <SortableContext
                          items={column.budgets.map(budget => budget.id)}
                          strategy={verticalListSortingStrategy}
                        >
                          {column.budgets.map((budget) => (
                            <SortableBudgetCard key={budget.id} budget={budget} />
                          ))}
                        </SortableContext>
                      </div>
                    </DroppableColumn>
                  </div>
                ))}
              </div>
              <DragOverlay>
                {activeBudget ? (
                  <div className="rotate-3 opacity-90">
                    <SortableBudgetCard budget={activeBudget} />
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
          </TabsContent>

          <TabsContent value="list" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>Budget List View</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {filteredAndSortedSummaries.map((budget) => (
                    <div key={budget.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${
                          budget.status === 'on-track' ? 'bg-green-500' :
                          budget.status === 'warning' ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`} />
                        <div>
                          <p className="font-medium">{budget.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {currency(budget.spent)} of {currency(budget.amount)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-medium ${budget.remaining < 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {currency(budget.remaining)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {budget.percentage.toFixed(1)}% used
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="timeline" className="mt-0">
            <div className="grid gap-6 xl:grid-cols-[1fr_260px]">
              <Card>
                <CardHeader>
                  <CardTitle>Spending Timeline</CardTitle>
                </CardHeader>
                <CardContent>
                  {chartData.length ? (
                    <ResponsiveContainer width="100%" height={300}>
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
                  ) : (
                    <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                      Not enough data to show timeline
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Goal Checkpoints</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {goalTimeline.map((entry) => (
                    <div key={entry.label} className="rounded-lg border p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">{entry.label}</p>
                          <p className="text-xs text-muted-foreground">Target: {currency(entry.goal)}</p>
                        </div>
                        {entry.actual !== undefined && (
                          <p className={`text-sm font-medium ${entry.actual > entry.goal ? 'text-red-600' : 'text-green-600'}`}>
                            {currency(entry.actual)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
