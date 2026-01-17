"use client"

import { useCallback, useMemo } from "react"
import { format } from "date-fns"

import { useBudgetStore } from "./use-budget-store"

export type FormatDateInput = Date | string | number

export function useFormatters() {
  const { currency, dateFormat } = useBudgetStore(state => state.settings)

  const currencyFormatter = useMemo(() => {
    try {
      return new Intl.NumberFormat("en-US", { style: "currency", currency })
    } catch {
      return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
    }
  }, [currency])

  const formatCurrency = useCallback(
    (value: number, options?: Intl.NumberFormatOptions) => {
      if (options) {
        return new Intl.NumberFormat("en-US", { style: "currency", currency, ...options }).format(value)
      }
      return currencyFormatter.format(value)
    },
    [currency, currencyFormatter],
  )

  const formatDate = useCallback(
    (value: FormatDateInput) => {
      const date = value instanceof Date ? value : new Date(value)
      return format(date, dateFormat)
    },
    [dateFormat],
  )

  return {
    currency,
    dateFormat,
    formatCurrency,
    formatDate,
  }
}
