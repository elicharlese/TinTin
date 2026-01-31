"use client"

import { useEffect, useMemo } from "react"
import { endOfMonth, isWithinInterval, parseISO, startOfMonth } from "date-fns"

import { useBudgetStore } from "@/hooks/use-budget-store"
import { useAuth } from "@/hooks/use-auth"
import { cn } from "@/lib/utils"

function useAggregateBudgetProgress() {
  const { walletAuthHeaders, getWalletAuthHeaders } = useAuth()
  const { budgets, categories, transactions, budgetPeriods, loadBudgets, isLoading, error } = useBudgetStore()

  useEffect(() => {
    if (!budgets.length) {
      void (async () => {
        const headers = (await getWalletAuthHeaders().catch(() => walletAuthHeaders)) ?? walletAuthHeaders ?? undefined
        await loadBudgets(headers)
      })()
    }
  }, [budgets.length, loadBudgets, walletAuthHeaders, getWalletAuthHeaders])

  const activePeriod = useMemo(() => {
    return (
      budgetPeriods.find((period) => period.isActive) || {
        id: "current-month",
        name: "Current Month",
        startDate: startOfMonth(new Date()).toISOString(),
        endDate: endOfMonth(new Date()).toISOString(),
        isActive: true,
      }
    )
  }, [budgetPeriods])

  const periodTransactions = useMemo(() => {
    if (!activePeriod?.startDate || !activePeriod?.endDate) {
      return []
    }

    const periodRange = {
      start: parseISO(activePeriod.startDate),
      end: parseISO(activePeriod.endDate),
    }

    return transactions.filter((transaction) => {
      if (!transaction.date) return false

      try {
        const transactionDate = parseISO(transaction.date)
        if (Number.isNaN(transactionDate.getTime())) {
          return false
        }

        return isWithinInterval(transactionDate, periodRange)
      } catch {
        return false
      }
    })
  }, [transactions, activePeriod])

  return useMemo(() => {
    if (!budgets.length) {
      return { totalBudget: 0, totalSpent: 0, percentage: 0, isLoading, error }
    }

    let totalBudget = 0
    let totalSpent = 0

    const findCategoryWithParents = (categoryId: string) => categories.find((c) => c.id === categoryId)

    const transactionMatchesCategory = (transactionCategoryId: string, budgetCategoryId: string): boolean => {
      if (transactionCategoryId === budgetCategoryId) return true
      let current = findCategoryWithParents(transactionCategoryId)
      while (current?.parentId) {
        if (current.parentId === budgetCategoryId) return true
        current = findCategoryWithParents(current.parentId)
      }
      return false
    }

    for (const budget of budgets) {
      const category = categories.find((c) => c.id === budget.categoryId)
      if (!category) continue

      const categoryTransactions = periodTransactions.filter((transaction) =>
        transaction.categoryId ? transactionMatchesCategory(transaction.categoryId, category.id) : false,
      )

      const spent = categoryTransactions
        .filter((transaction) => transaction.amount < 0)
        .reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0)

      totalBudget += budget.amount
      totalSpent += spent
    }

    const percentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0
    return { totalBudget, totalSpent, percentage, isLoading, error }
  }, [budgets, categories, periodTransactions, isLoading, error])
}

export function BudgetBattery({ className }: { className?: string }) {
  const { totalBudget, totalSpent, percentage, isLoading, error } = useAggregateBudgetProgress()

  if (isLoading) {
    return (
      <div
        className={cn(
          "rounded-2xl border border-border/60 bg-card/80 px-4 py-3 text-sm text-muted-foreground",
          className,
        )}
      >
        Loading budgets…
      </div>
    )
  }

  if (error) {
    return (
      <div
        className={cn(
          "rounded-2xl border border-destructive/60 bg-destructive/10 px-4 py-3 text-sm text-destructive",
          className,
        )}
      >
        {error}
      </div>
    )
  }

  if (!totalBudget) {
    return (
      <div
        className={cn(
          "rounded-2xl border border-border/60 bg-card/80 px-4 py-3 text-sm text-muted-foreground",
          className,
        )}
      >
        No budgets tracking this month yet.
      </div>
    )
  }

  const clamped = Math.min(percentage, 140)
  const overBudget = percentage > 100

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-3 rounded-2xl border border-border/60 bg-card/80 px-4 py-3 text-left shadow-inner shadow-black/10",
        className,
      )}
    >
      <div className="flex items-center justify-between text-xs uppercase tracking-wide text-muted-foreground">
        <span>Total budget progress</span>
        <span className={cn("font-semibold", overBudget && "text-red-500")}>{percentage.toFixed(0)}%</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative flex items-center">
          <div className="h-10 w-40 rounded-[12px] border border-border/70 bg-background/60 p-1">
            <div
              className={cn(
                "h-full rounded-[8px] bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all",
                overBudget && "from-red-400 to-red-600",
              )}
              style={{ width: `${Math.min(clamped, 100)}%` }}
            />
          </div>
          <div className="ml-1 h-5 w-2 rounded-r-[6px] border border-l-0 border-border/70 bg-background/60" />
        </div>
        <div className="flex flex-col text-sm">
          <span className="font-semibold text-foreground">
            {totalSpent.toLocaleString("en-US", { style: "currency", currency: "USD" })}
          </span>
          <span className="text-xs text-muted-foreground">
            of {totalBudget.toLocaleString("en-US", { style: "currency", currency: "USD" })} allocated
          </span>
        </div>
      </div>
      {overBudget && (
        <p className="text-xs font-medium text-red-500">
          You have exceeded this month’s total budget by {(percentage - 100).toFixed(0)}%.
        </p>
      )}
    </div>
  )
}
