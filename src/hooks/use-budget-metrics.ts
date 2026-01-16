"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/hooks/use-auth"

interface TodayBudgetData {
  income: number
  expense: number
  total: number
  trend: {
    income: { value: number; label: string }
    expense: { value: number; label: string }
  }
}

interface MonthlyBudgetData {
  income: number
  expense: number
  margin: {
    expected: number
    actual: number
  }
  trend: {
    income: { value: number; label: string }
    expense: { value: number; label: string }
  }
}

interface BudgetMetricsState<T> {
  data: T | null
  isLoading: boolean
  error: string | null
}

export function useTodayBudgetMetrics(): BudgetMetricsState<TodayBudgetData> {
  const { walletAuthHeaders } = useAuth()
  const [state, setState] = useState<BudgetMetricsState<TodayBudgetData>>({
    data: null,
    isLoading: false,
    error: null,
  })

  useEffect(() => {
    const fetchData = async () => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }))
      
      try {
        const response = await fetch("/api/budget/today", {
          headers: walletAuthHeaders ?? {},
        })

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        const result = await response.json()
        
        if (result.success) {
          setState({ data: result.data, isLoading: false, error: null })
        } else {
          setState({ data: null, isLoading: false, error: result.error || "Failed to fetch data" })
        }
      } catch (error) {
        setState({
          data: null,
          isLoading: false,
          error: error instanceof Error ? error.message : "Unknown error",
        })
      }
    }

    void fetchData()
  }, [walletAuthHeaders])

  return state
}

export function useMonthlyBudgetMetrics(): BudgetMetricsState<MonthlyBudgetData> {
  const { walletAuthHeaders } = useAuth()
  const [state, setState] = useState<BudgetMetricsState<MonthlyBudgetData>>({
    data: null,
    isLoading: false,
    error: null,
  })

  useEffect(() => {
    const fetchData = async () => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }))
      
      try {
        const response = await fetch("/api/budgets/monthly", {
          headers: walletAuthHeaders ?? {},
        })

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        const result = await response.json()
        
        if (result.success) {
          setState({ data: result.data, isLoading: false, error: null })
        } else {
          setState({ data: null, isLoading: false, error: result.error || "Failed to fetch data" })
        }
      } catch (error) {
        setState({
          data: null,
          isLoading: false,
          error: error instanceof Error ? error.message : "Unknown error",
        })
      }
    }

    void fetchData()
  }, [walletAuthHeaders])

  return state
}
