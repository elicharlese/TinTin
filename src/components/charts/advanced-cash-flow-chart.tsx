"use client"

import type React from "react"
import { useState, useMemo } from "react"
import { format, subDays, subMonths, subYears, startOfMonth, endOfMonth, eachDayOfInterval, eachWeekOfInterval, eachMonthOfInterval, parseISO, isSameMonth, isSameWeek, isSameDay, isValid } from "date-fns"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { AdvancedChart } from "@/components/charts/advanced-chart"
import { useBudgetStore } from "@/hooks/use-budget-store"
import { useAuth } from "@/hooks/use-auth"
import { Download, TrendingUp, TrendingDown, DollarSign, Target, BarChart3, Filter, Calendar, Calculator } from "lucide-react"
import { toast } from "@/components/ui/use-toast"

interface AdvancedCashFlowChartProps {
  transactions: any[]
  dateRange: [Date, Date]
  height?: number
}

interface MarketData {
  date: string
  sp500: number
  nasdaq: number
  interestRate: number
  inflation: number
}

export function AdvancedCashFlowChart({ transactions, dateRange, height = 400 }: AdvancedCashFlowChartProps) {
  const { user } = useAuth()
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [amountThreshold, setAmountThreshold] = useState<number>(0)
  const [showMarketOverlay, setShowMarketOverlay] = useState(false)
  const [forecastPeriod, setForecastPeriod] = useState<number>(3)

  // Get unique categories from transactions
  const availableCategories = useMemo(() => {
    const categories = new Set<string>()
    transactions.forEach(t => {
      if (t.categoryId) categories.add(t.categoryId)
    })
    return Array.from(categories)
  }, [transactions])

  // Filter transactions based on criteria
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      // Category filter
      if (selectedCategories.length > 0 && !selectedCategories.includes(t.categoryId)) {
        return false
      }
      // Amount threshold filter
      if (Math.abs(t.amount) < amountThreshold) {
        return false
      }
      return true
    })
  }, [transactions, selectedCategories, amountThreshold])

  // Generate cash flow data
  const cashFlowData = useMemo(() => {
    const diffInDays = Math.ceil((dateRange[1].getTime() - dateRange[0].getTime()) / (1000 * 60 * 60 * 24))
    let intervals: Date[] = []

    if (diffInDays <= 31) {
      intervals = eachDayOfInterval({ start: dateRange[0], end: dateRange[1] })
    } else if (diffInDays <= 90) {
      intervals = eachWeekOfInterval({ start: dateRange[0], end: dateRange[1] })
    } else {
      intervals = eachMonthOfInterval({ start: dateRange[0], end: dateRange[1] })
    }

    return intervals.map((intervalDate) => {
      const intervalTransactions = filteredTransactions.filter((transaction) => {
        if (!transaction?.date || typeof transaction.date !== "string") {
          return false
        }

        let transactionDate: Date
        try {
          transactionDate = parseISO(transaction.date)
        } catch {
          return false
        }

        if (!isValid(transactionDate)) {
          return false
        }

        if (diffInDays <= 31) {
          return isSameDay(transactionDate, intervalDate)
        } else if (diffInDays <= 90) {
          return isSameWeek(transactionDate, intervalDate)
        } else {
          return isSameMonth(transactionDate, intervalDate)
        }
      })

      const income = intervalTransactions.filter((t) => t.amount > 0).reduce((sum, t) => sum + t.amount, 0)
      const expenses = intervalTransactions.filter((t) => t.amount < 0).reduce((sum, t) => sum + Math.abs(t.amount), 0)
      const net = income - expenses

      let dateLabel
      if (diffInDays <= 31) {
        dateLabel = format(intervalDate, "MMM d")
      } else if (diffInDays <= 90) {
        dateLabel = format(intervalDate, "MMM d")
      } else {
        dateLabel = format(intervalDate, "MMM yyyy")
      }

      return {
        date: dateLabel,
        income,
        expenses,
        net,
        cumulativeNet: 0, // Will be calculated below
      }
    })
  }, [filteredTransactions, dateRange])

  // Calculate cumulative cash flow and statistics
  const enhancedCashFlowData = useMemo(() => {
    let cumulative = 0
    return cashFlowData.map((point, index) => {
      cumulative += point.net
      return {
        ...point,
        cumulativeNet: cumulative,
        // Add moving averages
        incomeMA: calculateMovingAverage(cashFlowData.slice(0, index + 1).map(p => p.income), 7),
        expensesMA: calculateMovingAverage(cashFlowData.slice(0, index + 1).map(p => p.expenses), 7),
        netMA: calculateMovingAverage(cashFlowData.slice(0, index + 1).map(p => p.net), 7),
      }
    })
  }, [cashFlowData])

  // Calculate financial statistics
  const statistics = useMemo(() => {
    if (cashFlowData.length === 0) return null

    const totalIncome = cashFlowData.reduce((sum, d) => sum + d.income, 0)
    const totalExpenses = cashFlowData.reduce((sum, d) => sum + d.expenses, 0)
    const totalNet = cashFlowData.reduce((sum, d) => sum + d.net, 0)
    const avgMonthlyIncome = totalIncome / Math.max(1, cashFlowData.length / 30)
    const avgMonthlyExpenses = totalExpenses / Math.max(1, cashFlowData.length / 30)

    const netValues = cashFlowData.map(d => d.net)
    const volatility = calculateVolatility(netValues)

    return {
      totalIncome,
      totalExpenses,
      totalNet,
      avgMonthlyIncome,
      avgMonthlyExpenses,
      volatility,
      savingsRate: totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0,
    }
  }, [cashFlowData])

  // Generate forecast data
  const forecastData = useMemo(() => {
    if (cashFlowData.length < 3) return []

    const lastPoint = enhancedCashFlowData[enhancedCashFlowData.length - 1]
    const forecast = []

    for (let i = 1; i <= forecastPeriod; i++) {
      const futureDate = new Date()
      futureDate.setDate(futureDate.getDate() + i * 30) // Monthly forecast

      forecast.push({
        date: format(futureDate, "MMM yyyy"),
        income: lastPoint.incomeMA || lastPoint.income,
        expenses: lastPoint.expensesMA || lastPoint.expenses,
        net: (lastPoint.incomeMA || lastPoint.income) - (lastPoint.expensesMA || lastPoint.expenses),
        cumulativeNet: lastPoint.cumulativeNet + ((lastPoint.netMA || lastPoint.net) * i),
        isForecast: true,
      })
    }

    return forecast
  }, [enhancedCashFlowData, forecastPeriod])

  // Combine actual and forecast data
  const combinedData = useMemo(() => {
    return [...enhancedCashFlowData, ...forecastData]
  }, [enhancedCashFlowData, forecastData])

  // Export data functionality
  const exportData = () => {
    const csvContent = [
      ['Date', 'Income', 'Expenses', 'Net', 'Cumulative Net'].join(','),
      ...combinedData.map(row => [
        row.date,
        row.income.toFixed(2),
        row.expenses.toFixed(2),
        row.net.toFixed(2),
        row.cumulativeNet.toFixed(2)
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `cash-flow-${format(new Date(), 'yyyy-MM-dd')}.csv`
    a.click()
    URL.revokeObjectURL(url)

    toast({
      title: "Export successful",
      description: "Cash flow data exported to CSV",
    })
  }

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      {statistics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Income</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                ${statistics.totalIncome.toLocaleString()}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
              <TrendingDown className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                ${statistics.totalExpenses.toLocaleString()}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Net Cash Flow</CardTitle>
              <DollarSign className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${statistics.totalNet >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${statistics.totalNet.toLocaleString()}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Savings Rate</CardTitle>
              <Target className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {statistics.savingsRate.toFixed(1)}%
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Analysis Controls
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Category Filter */}
            <div className="space-y-2">
              <Label>Categories</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {availableCategories.map(category => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Amount Threshold */}
            <div className="space-y-2">
              <Label>Min Amount ($)</Label>
              <Input
                type="number"
                value={amountThreshold}
                onChange={(e) => setAmountThreshold(Number(e.target.value))}
                placeholder="0"
              />
            </div>

            {/* Forecast Period */}
            <div className="space-y-2">
              <Label>Forecast (Months)</Label>
              <Select value={forecastPeriod.toString()} onValueChange={(value) => setForecastPeriod(Number(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Month</SelectItem>
                  <SelectItem value="3">3 Months</SelectItem>
                  <SelectItem value="6">6 Months</SelectItem>
                  <SelectItem value="12">12 Months</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Export Button */}
            <div className="space-y-2">
              <Label>Actions</Label>
              <Button onClick={exportData} variant="outline" className="w-full">
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Advanced Chart */}
      <AdvancedChart
        data={combinedData}
        title="Advanced Cash Flow Analysis"
        description="Income, expenses, net flow with forecasting and market correlations"
        height={height}
        showBrush={true}
        enableZoom={true}
        enableFilter={true}
        dataKeys={['income', 'expenses', 'net', 'cumulativeNet', 'incomeMA', 'expensesMA', 'netMA']}
      />

      {/* Active Filters Display */}
      {(selectedCategories.length > 0 || amountThreshold > 0) && (
        <div className="flex flex-wrap gap-2">
          {selectedCategories.map(category => (
            <Badge key={category} variant="secondary">
              Category: {category}
            </Badge>
          ))}
          {amountThreshold > 0 && (
            <Badge variant="secondary">
              Min Amount: ${amountThreshold}
            </Badge>
          )}
        </div>
      )}
    </div>
  )
}

// Helper functions
function calculateMovingAverage(data: number[], period: number): number {
  if (data.length < period) return data[data.length - 1] || 0
  const slice = data.slice(-period)
  return slice.reduce((sum, val) => sum + val, 0) / slice.length
}

function calculateVolatility(data: number[]): number {
  if (data.length < 2) return 0
  const mean = data.reduce((sum, val) => sum + val, 0) / data.length
  const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length
  return Math.sqrt(variance)
}