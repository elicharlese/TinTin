import type React from "react"
import { create } from "zustand"
import { useBudgetStore } from "./use-budget-store"
import { useGoalsStore } from "./use-goals-store"

export type SearchResultType = "transaction" | "account" | "category" | "budget" | "goal"

export interface SearchResult {
  id: string
  type: SearchResultType
  title: string
  description: string
  amount?: number
  date?: string
  icon?: React.ReactNode
  url: string
}

interface SearchState {
  query: string
  results: SearchResult[]
  isSearching: boolean
  setQuery: (query: string) => void
  search: (query: string) => void
  clearSearch: () => void
}

export const useSearchStore = create<SearchState>((set, get) => ({
  query: "",
  results: [],
  isSearching: false,

  setQuery: (query: string) => {
    set({ query })
    if (query.trim().length > 1) {
      get().search(query)
    } else {
      set({ results: [] })
    }
  },

  search: (query: string) => {
    set({ isSearching: true })

    // Simulate search delay
    setTimeout(() => {
      const budgetStore = useBudgetStore.getState()
      const goalsStore = useGoalsStore.getState()
      const results: SearchResult[] = []

      const normalizedQuery = query.toLowerCase().trim()
      const transactions = budgetStore.transactions ?? []
      const categories = budgetStore.categories ?? []
      const accounts = budgetStore.accounts ?? []
      const budgets = budgetStore.budgets ?? []
      const goals = goalsStore.goals ?? []

      const categoryIndex = categories.reduce<Record<string, (typeof categories)[number]>>((acc, category) => {
        acc[category.id] = category
        return acc
      }, {})

      const accountIndex = accounts.reduce<Record<string, (typeof accounts)[number]>>((acc, account) => {
        acc[account.id] = account
        return acc
      }, {})

      // Search transactions
      transactions.forEach((transaction) => {
        const description = transaction.description?.toLowerCase() ?? ""
        const categoryName = categoryIndex[transaction.categoryId]?.name ?? ""
        const categorySlug = categoryName.toLowerCase()
        const accountName = accountIndex[transaction.accountId]?.name ?? ""
        const accountSlug = accountName.toLowerCase()
        const amountString = transaction.amount?.toString() ?? ""
        const tags = transaction.tags?.map((tag) => tag.toLowerCase()) ?? []

        const matches =
          description.includes(normalizedQuery) ||
          categorySlug.includes(normalizedQuery) ||
          accountSlug.includes(normalizedQuery) ||
          amountString.includes(normalizedQuery) ||
          tags.some((tag) => tag.includes(normalizedQuery))

        if (matches) {
          results.push({
            id: transaction.id,
            type: "transaction",
            title: transaction.description || "Transaction",
            description: `${categoryName || "Uncategorized"} • ${accountName || "Unknown account"} • ${new Date(
              transaction.date,
            ).toLocaleDateString()}`,
            amount: transaction.amount,
            date: transaction.date,
            url: `/transactions?id=${transaction.id}`,
          })
        }
      })

      // Search categories
      categories.forEach((category) => {
        if (category.name?.toLowerCase().includes(normalizedQuery)) {
          results.push({
            id: category.id,
            type: "category",
            title: category.name,
            description: `Category • ${category.type}`,
            url: `/transactions?category=${category.id}`,
          })
        }
      })

      // Search accounts
      accounts.forEach((account) => {
        const accountMatch =
          account.name?.toLowerCase().includes(normalizedQuery) ||
          account.institution?.toLowerCase().includes(normalizedQuery) ||
          account.type?.toLowerCase().includes(normalizedQuery)

        if (accountMatch) {
          results.push({
            id: account.id,
            type: "account",
            title: account.name,
            description: `Account • Balance: $${account.balance.toFixed(2)}`,
            amount: account.balance,
            url: `/accounts?id=${account.id}`,
          })
        }
      })

      // Search budgets
      budgets.forEach((budget) => {
        const budgetCategoryName = categoryIndex[budget.categoryId]?.name ?? ""
        if (budgetCategoryName.toLowerCase().includes(normalizedQuery)) {
          results.push({
            id: budget.id,
            type: "budget",
            title: budgetCategoryName || "Budget",
            description: `Budget • $${budget.amount.toFixed(2)}`,
            amount: budget.amount,
            url: `/budget?id=${budget.id}`,
          })
        }
      })

      // Search goals
      goals.forEach((goal) => {
        const goalName = goal.name?.toLowerCase() ?? ""
        const goalCategory = goal.category?.toLowerCase() ?? ""
        const goalNotes = goal.notes?.toLowerCase() ?? ""
        const targetAmountString = goal.targetAmount?.toString() ?? ""
        const currentAmountString = goal.currentAmount?.toString() ?? ""

        const matches =
          goalName.includes(normalizedQuery) ||
          goalCategory.includes(normalizedQuery) ||
          goalNotes.includes(normalizedQuery) ||
          targetAmountString.includes(normalizedQuery) ||
          currentAmountString.includes(normalizedQuery)

        if (matches) {
          results.push({
            id: goal.id,
            type: "goal",
            title: goal.name,
            description: `${goal.category} • Target: $${goal.targetAmount.toFixed(2)} • Current: $${goal.currentAmount.toFixed(2)}`,
            amount: goal.currentAmount,
            date: goal.targetDate,
            url: `/goals?id=${goal.id}`,
          })
        }
      })

      set({
        results: results.slice(0, 10), // Limit to 10 results
        isSearching: false,
      })
    }, 300)
  },

  clearSearch: () => {
    set({ query: "", results: [] })
  },
}))

