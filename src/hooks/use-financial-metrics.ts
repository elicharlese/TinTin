"use client"

import { useMemo } from "react"
import { useBudgetStore } from "@/hooks/use-budget-store"

interface FinancialMetrics {
  monthlyIncome: number
  monthlyExpenses: number
  monthlySavings: number
  savingsRate: number
  hasEmergencyFund: boolean
  netSavings: number
}

interface RetirementMetrics {
  currentSavings: number
  yearsToRetirement: number
  retirementTarget: number
  progressPercentage: number
  grassNumber: number
  status: 'on-track' | 'behind' | 'ahead'
}

export function useFinancialMetrics(): FinancialMetrics {
  const { transactions, accounts, categories } = useBudgetStore()

  return useMemo((): FinancialMetrics => {
    const threeMonthsAgo = new Date()
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3)

    const recentTransactions = transactions.filter(t =>
      t.date && new Date(t.date) >= threeMonthsAgo
    )

    const monthlyIncome = recentTransactions
      .filter(t => {
        const category = categories.find(c => c.id === t.categoryId)
        return category?.type === 'income'
      })
      .reduce((sum, t) => sum + Math.abs(t.amount), 0) / 3

    const monthlyExpenses = recentTransactions
      .filter(t => {
        const category = categories.find(c => c.id === t.categoryId)
        return category?.type === 'expense'
      })
      .reduce((sum, t) => sum + Math.abs(t.amount), 0) / 3

    const monthlySavings = monthlyIncome - monthlyExpenses
    const savingsRate = monthlyIncome > 0 ? (monthlySavings / monthlyIncome) * 100 : 0
    const hasEmergencyFund = accounts.some(a => a.type === 'savings' && a.balance >= monthlyExpenses * 6)

    return {
      monthlyIncome,
      monthlyExpenses,
      monthlySavings,
      savingsRate,
      hasEmergencyFund,
      netSavings: monthlySavings
    }
  }, [transactions, accounts, categories])
}

export function useRetirementMetrics(targetAmount: number = 2200000): RetirementMetrics {
  const { accounts } = useBudgetStore()
  const financialMetrics = useFinancialMetrics()

  return useMemo((): RetirementMetrics => {
    // Calculate current savings from investment/savings accounts
    const savingsAccounts = accounts.filter(account =>
      account.type === 'savings' || account.type === 'investment'
    )
    const currentSavings = savingsAccounts.reduce((sum, account) => sum + account.balance, 0)

    const yearsToRetirement = financialMetrics.monthlySavings > 0
      ? Math.max(0, (targetAmount - currentSavings) / (financialMetrics.monthlySavings * 12))
      : 999

    const progressPercentage = Math.min(100, (currentSavings / targetAmount) * 100)

    // GRASS number calculation (25x annual expenses)
    const annualExpenses = financialMetrics.monthlyExpenses * 12
    const grassNumber = annualExpenses * 25

    let status: 'on-track' | 'behind' | 'ahead' = 'on-track'
    if (yearsToRetirement > 30) status = 'behind'
    else if (yearsToRetirement < 20) status = 'ahead'

    return {
      currentSavings,
      yearsToRetirement,
      retirementTarget: targetAmount,
      progressPercentage,
      grassNumber,
      status
    }
  }, [accounts, financialMetrics, targetAmount])
}