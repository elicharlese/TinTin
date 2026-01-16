"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/hooks/use-auth"

interface CashflowDataPoint {
  date: string
  cashflow: number
  income: number
  expense: number
}

interface CashflowDataState {
  data: CashflowDataPoint[]
  isLoading: boolean
  error: string | null
}

export function useCashflowData(days: number = 30): CashflowDataState {
  const { walletAuthHeaders } = useAuth()
  const [state, setState] = useState<CashflowDataState>({
    data: [],
    isLoading: false,
    error: null,
  })

  useEffect(() => {
    const fetchData = async () => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }))

      try {
        const endDate = new Date()
        const startDate = new Date()
        startDate.setDate(endDate.getDate() - days)

        const response = await fetch(`/api/reports/income-expenses?start_date=${startDate.toISOString().split('T')[0]}&end_date=${endDate.toISOString().split('T')[0]}`, {
          headers: walletAuthHeaders ?? {},
        })

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        const result = await response.json()

        if (result.period && result.trend) {
          // Convert trend data to cashflow data points
          const data: CashflowDataPoint[] = result.trend.map((day: any) => ({
            date: day.date,
            cashflow: day.income - day.expenses,
            income: day.income,
            expense: day.expenses
          }))

          setState({ data, isLoading: false, error: null })
        } else {
          setState({ data: [], isLoading: false, error: result.error || "Failed to fetch data" })
        }
      } catch (error) {
        setState({
          data: [],
          isLoading: false,
          error: error instanceof Error ? error.message : "Unknown error",
        })
      }
    }

    void fetchData()
  }, [walletAuthHeaders, days])

  return state
}