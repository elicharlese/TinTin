"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useBudgetStore } from "@/hooks/use-budget-store"
import { CashFlowChart } from "@/components/charts/cash-flow-chart"
import { AdvancedCashFlowChart } from "@/components/charts/advanced-cash-flow-chart"
import { IncomeBreakdownChart } from "@/components/charts/income-breakdown-chart"
import { CategoryBreakdownChart } from "@/components/charts/category-breakdown-chart"
import { subMonths, startOfMonth, endOfMonth, startOfYear, endOfYear } from "date-fns"

type CashFlowPageProps = {
  viewToggle?: React.ReactNode
}

export function CashFlowPage({ viewToggle }: CashFlowPageProps) {
  const { transactions } = useBudgetStore()
  const [pageTab, setPageTab] = useState<"summary" | "chart">("summary")
  const [timeRange, setTimeRange] = useState<"3m" | "6m" | "1y" | "all">("3m")
  const [chartView, setChartView] = useState<"basic" | "advanced">("basic")

  // Calculate date range based on selected time range
  const getDateRange = (): [Date, Date] => {
    const now = new Date()

    switch (timeRange) {
      case "3m":
        return [startOfMonth(subMonths(now, 2)), endOfMonth(now)]
      case "6m":
        return [startOfMonth(subMonths(now, 5)), endOfMonth(now)]
      case "1y":
        return [startOfYear(now), endOfYear(now)]
      case "all":
        // For "all", we'll just use a large range
        return [new Date(2020, 0, 1), now]
    }
  }

  const dateRange = getDateRange()

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold">Cash Flow</h2>
          <p className="text-muted-foreground">Track your income and expenses over time</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end sm:gap-4">
          {viewToggle && <div className="w-full sm:w-auto">{viewToggle}</div>}
          <Tabs value={pageTab} onValueChange={(value) => setPageTab(value as "summary" | "chart")} className="w-full sm:w-auto">
            <TabsList className="grid grid-cols-2 pt-[5px]">
              <TabsTrigger value="summary">Summary</TabsTrigger>
              <TabsTrigger value="chart">Chart</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      <Tabs value={pageTab} onValueChange={(value) => setPageTab(value as "summary" | "chart")}>
        <TabsContent value="summary" className="mt-0">
          <div className="grid grid-cols-1 gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Income Breakdown</CardTitle>
                  <CardDescription>Top income sources</CardDescription>
                </CardHeader>
                <CardContent>
                  <IncomeBreakdownChart />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Expense Breakdown</CardTitle>
                  <CardDescription>Top spending categories</CardDescription>
                </CardHeader>
                <CardContent>
                  <CategoryBreakdownChart showCard={false} />
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="chart" className="mt-0">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border/40 bg-card/40 p-3">
              <div className="flex flex-wrap gap-2">
                {[{ value: "basic", label: "Basic View" }, { value: "advanced", label: "Advanced Analysis" }].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setChartView(option.value as "basic" | "advanced")}
                    className={`rounded-full border px-4 py-1 text-sm transition ${
                      chartView === option.value
                        ? "border-primary/80 bg-primary/10 text-primary"
                        : "border-border/50 text-muted-foreground hover:border-border"
                    }`}
                    aria-pressed={chartView === option.value}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <div className="ml-auto flex flex-wrap gap-2">
                {[{ value: "3m", label: "3 Months" }, { value: "6m", label: "6 Months" }, { value: "1y", label: "1 Year" }, { value: "all", label: "All Time" }].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setTimeRange(option.value as "3m" | "6m" | "1y" | "all")}
                    className={`rounded-full border px-3 py-1 text-sm transition ${
                      timeRange === option.value
                        ? "border-primary/80 bg-primary/10 text-primary"
                        : "border-border/50 text-muted-foreground hover:border-border"
                    }`}
                    aria-pressed={timeRange === option.value}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {chartView === "basic" ? (
              <Card>
                <CardHeader>
                  <CardTitle>Cash Flow Overview</CardTitle>
                  <CardDescription>Income (above) vs Expenses (below) with Net Flow Trend</CardDescription>
                </CardHeader>
                <CardContent>
                  <CashFlowChart transactions={transactions} dateRange={dateRange} />
                </CardContent>
              </Card>
            ) : (
              <AdvancedCashFlowChart transactions={transactions} dateRange={dateRange} height={500} />
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

