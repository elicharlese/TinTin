"use client"

import { BudgetMetricCard } from "./budget-metric-card"
import { useTodayBudgetMetrics } from "@/hooks/use-budget-metrics"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"

export function BudgetToday() {
  const { data, isLoading, error } = useTodayBudgetMetrics()

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load today&apos;s budget data: {error}
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <BudgetMetricCard
          title="Today's Income"
          value={data?.income ?? null}
          description="Real-time view of today's transactions and budget impact"
          variant="income"
          status={data?.income && data.income > 0 ? "positive" : "neutral"}
          isLoading={isLoading}
          trend={data?.trend.income}
        />

        <BudgetMetricCard
          title="Today's Expense"
          value={data?.expense ? -data.expense : null}
          description="Real-time view of today's transactions and budget impact"
          variant="expense"
          status={data?.expense && data.expense > 0 ? "negative" : "neutral"}
          isLoading={isLoading}
          trend={data?.trend.expense}
        />

        <BudgetMetricCard
          title="Today's Total"
          value={data?.total ?? null}
          description="Real-time view of today's transactions and budget impact"
          variant="total"
          status={
            data?.total
              ? data.total > 0
                ? "positive"
                : data.total < 0
                  ? "negative"
                  : "neutral"
              : "neutral"
          }
          isLoading={isLoading}
          className="md:col-span-2 lg:col-span-1"
        />
      </div>
    </div>
  )
}
