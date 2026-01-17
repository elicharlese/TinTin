"use client"

import { useAuth } from "./use-auth"
import { useBudgetStore } from "./use-budget-store"

export function useBudgetData() {
  const { user } = useAuth()
  const store = useBudgetStore()

  return {
    transactions: user ? store.transactions : [],
    accounts: user ? store.accounts : [],
    categories: store.categories,
    tags: store.tags,
    budgetPeriods: store.budgetPeriods,
    budgets: store.budgets,
    settings: store.settings,
    savedTransactionViews: store.savedTransactionViews,
    isLoading: store.isLoading,
    error: store.error,
    forecastData: store.forecastData,
    monthlyBudgetAllocations: store.monthlyBudgetAllocations,
    // actions
    addTransaction: store.addTransaction,
    updateTransaction: store.updateTransaction,
    deleteTransaction: store.deleteTransaction,
    bulkDeleteTransactions: store.bulkDeleteTransactions,
    duplicateTransaction: store.duplicateTransaction,
    addCategory: store.addCategory,
    updateCategory: store.updateCategory,
    deleteCategory: store.deleteCategory,
    mergeCategories: store.mergeCategories,
    addAccount: store.addAccount,
    updateAccount: store.updateAccount,
    deleteAccount: store.deleteAccount,
    addTag: store.addTag,
    updateTag: store.updateTag,
    deleteTag: store.deleteTag,
    addBudget: store.addBudget,
    updateBudget: store.updateBudget,
    deleteBudget: store.deleteBudget,
    addBudgetPeriod: store.addBudgetPeriod,
    updateBudgetPeriod: store.updateBudgetPeriod,
    deleteBudgetPeriod: store.deleteBudgetPeriod,
    updateSettings: store.updateSettings,
    exportData: store.exportData,
    importData: store.importData,
    resetData: store.resetData,
    updateForecastCategoryValue: store.updateForecastCategoryValue,
    addForecastCategory: store.addForecastCategory,
    setMonthlyBudgetAllocation: store.setMonthlyBudgetAllocation,
    addTransactionView: store.addTransactionView,
    updateTransactionView: store.updateTransactionView,
    deleteTransactionView: store.deleteTransactionView,
  }
}