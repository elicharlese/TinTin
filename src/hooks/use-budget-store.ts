"use client"

import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"
import { toast } from "@/components/ui/use-toast"
import { useAuth } from "@/hooks/use-auth"
import { isDemoMode as envDemoMode } from "@/lib/utils/env"

export type CategoryType = "income" | "expense"
export type AccountType = "checking" | "savings" | "credit" | "investment" | "cash" | "loan" | "other"
export type RecurrenceType = "none" | "daily" | "weekly" | "biweekly" | "monthly" | "quarterly" | "yearly" | "custom"

export interface Category {
  id: string
  name: string
  type: CategoryType
  parentId: string | null
  color?: string
  icon?: string
  isHidden?: boolean
}

export interface Account {
  id: string
  name: string
  type: AccountType
  balance: number
  institution?: string
  lastUpdated?: string
  isHidden?: boolean
  color?: string
  icon?: string
}

export interface Transaction {
  id: string
  date?: string
  description: string
  amount: number
  categoryId: string
  accountId: string
  notes?: string
  isRecurring?: boolean
  recurrenceType?: RecurrenceType
  recurrenceCustomDays?: number
  tags?: string[]
  isExcludedFromReports?: boolean
  isReviewed?: boolean
  attachments?: string[]
  createdAt: string
  updatedAt: string
}

export interface Tag {
  id: string
  name: string
  color?: string
}

export interface BudgetPeriod {
  id: string
  name: string
  startDate: string
  endDate: string
  isActive: boolean
}

export interface Budget {
  id: string
  categoryId: string
  periodId: string
  amount: number
  title?: string
  description?: string
  referenceUrl?: string
  notes?: string
}

export interface UserSettings {
  // General
  currency: string
  dateFormat: string
  timezone: string
  language: string
  defaultAccount: string | null
  defaultView: "transactions" | "dashboard" | "reports"

  // Display
  theme: "light" | "dark" | "system"
  fontSize: "small" | "medium" | "large"
  compactMode: boolean
  sidebarCollapsed: boolean
  animationsEnabled: boolean
  hideZeroTransactions: boolean
  showRunningBalance: boolean

  // Accessibility
  highContrast: boolean
  reducedMotion: boolean
  screenReaderOptimized: boolean
  keyboardNavigation: boolean

  // Notifications
  emailNotifications: boolean
  pushNotifications: boolean
  budgetAlerts: boolean
  transactionAlerts: boolean
  alertThresholds: {
    budgetWarning: number // percentage
    budgetCritical: number // percentage
    lowBalance: number // amount
  }

  // Privacy
  analyticsEnabled: boolean
  dataSharing: boolean
  cookieConsent: boolean

  // Security
  sessionTimeout: number // minutes
  twoFactorEnabled: boolean

  // Integrations
  integrations: {
    monarch: {
      enabled: boolean
      autoSync: boolean
      syncFrequency: "manual" | "hourly" | "daily" | "weekly"
    }
    automation: {
      enabled: boolean
      rules: boolean
    }
  }

  // Budget
  budgetSettings: {
    defaultPeriod: "monthly" | "quarterly" | "yearly"
    autoCarryover: boolean
    showProgressBars: boolean
    alertOnOverspend: boolean
  }

  // Transactions
  transactionSettings: {
    defaultCategory: string | null
    autoCategorization: boolean
    duplicateDetection: boolean
    requireNotes: boolean
    defaultTags: string[]
  }

  // Reports
  reportSettings: {
    defaultDateRange: "last7days" | "last30days" | "last3months" | "last6months" | "lastyear" | "custom"
    chartType: "bar" | "line" | "pie" | "area"
    showTrends: boolean
    exportFormat: "pdf" | "csv" | "xlsx"
  }

  // Charts
  chartSettings: {
    defaultColors: string[]
    animations: boolean
    gridLines: boolean
    legend: boolean
    tooltips: boolean
  }

  // Performance
  performanceSettings: {
    autoSave: boolean
    autoSaveInterval: number // seconds
    cacheEnabled: boolean
    dataRetention: number // days
  }

  // Backup
  backupSettings: {
    autoBackup: boolean
    backupFrequency: "daily" | "weekly" | "monthly"
    retentionPeriod: number // days
    cloudBackup: boolean
  }

  // Family/Corporate
  multiUserSettings: {
    role: "admin" | "member" | "viewer"
    permissions: {
      canEditTransactions: boolean
      canEditBudgets: boolean
      canViewReports: boolean
      canManageUsers: boolean
    }
  }
}

export interface TransactionFiltersState {
  searchQuery: string
  dateRange: { from: string | null; to: string | null }
  categoryId: string | null
  accountId: string | null
  tagId: string | null
  showUnreviewed: boolean
  showRecurring: boolean
  frequency: RecurrenceType | null
}

export interface SavedTransactionView {
  id: string
  name: string
  filters: TransactionFiltersState
}

export type MonthlyBudgetSection = "income" | "expenses" | "goals" | "savings"

export interface MonthlyBudgetEntry {
  income: Record<string, number>
  expenses: Record<string, number>
  goals: Record<string, number>
  savings: Record<string, number>
  total: number
}

export type MonthlyBudgetYearData = Record<string, MonthlyBudgetEntry>

type ForecastValue = number | "-"

interface ForecastRecord {
  [month: string]: ForecastValue
  YTD: ForecastValue
}

interface ForecastTotalsRecord {
  [month: string]: number
  YTD: number
}

interface ForecastData {
  income: ForecastTotalsRecord
  categories: Record<string, ForecastRecord>
  expenses: Record<string, ForecastRecord>
  totals: {
    income: ForecastTotalsRecord
    expenses: ForecastTotalsRecord
    net: ForecastTotalsRecord
  }
}

interface BudgetStore {
  transactions: Transaction[]
  categories: Category[]
  accounts: Account[]
  tags: Tag[]
  budgetPeriods: BudgetPeriod[]
  budgets: Budget[]
  settings: UserSettings
  savedTransactionViews: SavedTransactionView[]
  isLoading: boolean
  error: string | null
  forecastData: ForecastData

  monthlyBudgetAllocations: Record<string, MonthlyBudgetYearData>

  // Transaction actions
  addTransaction: (transaction: Omit<Transaction, "id" | "createdAt" | "updatedAt">) => string
  updateTransaction: (id: string, transaction: Partial<Omit<Transaction, "id" | "createdAt" | "updatedAt">>) => boolean
  deleteTransaction: (id: string) => boolean
  bulkDeleteTransactions: (ids: string[]) => boolean
  duplicateTransaction: (id: string) => string | null

  // Category actions
  addCategory: (category: Omit<Category, "id">) => string
  updateCategory: (id: string, category: Partial<Omit<Category, "id">>) => boolean
  deleteCategory: (id: string) => boolean
  mergeCategories: (sourceId: string, targetId: string) => boolean

  // Account actions
  addAccount: (account: Omit<Account, "id">) => string
  updateAccount: (id: string, account: Partial<Omit<Account, "id">>) => boolean
  deleteAccount: (id: string) => boolean

  // Tag actions
  addTag: (tag: Omit<Tag, "id">) => string
  updateTag: (id: string, tag: Partial<Omit<Tag, "id">>) => boolean
  deleteTag: (id: string) => boolean

  // Budget actions
  addBudget: (budget: Omit<Budget, "id">) => Promise<string>
  loadBudgets: (headers?: HeadersInit) => Promise<void>
  updateBudget: (id: string, budget: Partial<Omit<Budget, "id">>) => boolean
  deleteBudget: (id: string) => boolean

  // Budget period actions
  addBudgetPeriod: (period: Omit<BudgetPeriod, "id">) => string
  updateBudgetPeriod: (id: string, period: Partial<Omit<BudgetPeriod, "id">>) => boolean
  deleteBudgetPeriod: (id: string) => boolean

  // Settings actions
  updateSettings: (settings: Partial<UserSettings>) => void

  // Data actions
  exportData: () => string
  importData: (data: string) => boolean
  resetData: () => void
  updateForecastCategoryValue: (section: "income" | "expenses", category: string, month: string, value: number) => void
  addForecastCategory: (section: "income" | "expenses", name: string) => void
  renameMonthlyBudgetRow: (section: MonthlyBudgetSection, oldRowId: string, newRowId: string) => void
  deleteMonthlyBudgetRow: (section: MonthlyBudgetSection, rowId: string) => void

  setMonthlyBudgetAllocation: (payload: {
    year: string
    month: string
    section: MonthlyBudgetSection
    rowId: string
    value: number
  }) => void

  addTransactionView: (payload: Omit<SavedTransactionView, "id">) => string
  updateTransactionView: (id: string, updates: Partial<Omit<SavedTransactionView, "id">>) => boolean
  deleteTransactionView: (id: string) => boolean
}

// Default categories – only structural roots, so customers add their own taxonomy.
const defaultCategories: Category[] = [
  { id: "income", name: "Income", type: "income", parentId: null, color: "#22c55e" },
  { id: "expenses", name: "Expenses", type: "expense", parentId: null, color: "#ef4444" },
]

// Default accounts
const defaultAccounts: Account[] = []

// Default tags – start empty to avoid demo data
const defaultTags: Tag[] = []

// Demo tag names to filter out during migration
const demoTagNames = new Set<string>([
  "Work",
  "Personal", 
  "Finance",
  "Health",
])

// Default budget periods
const defaultBudgetPeriods: BudgetPeriod[] = [
  {
    id: "current-month",
    name: "Current Month",
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString(),
    endDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString(),
    isActive: true,
  },
]

// Default budgets
const defaultBudgets: Budget[] = []
// Default settings
const defaultSettings: UserSettings = {
  currency: "USD",
  dateFormat: "MM/dd/yyyy",
  timezone: "UTC",
  language: "en",
  defaultAccount: null,
  defaultView: "transactions",
  // Display
  theme: "light",
  fontSize: "medium",
  compactMode: false,
  sidebarCollapsed: false,
  animationsEnabled: true,
  hideZeroTransactions: false,
  showRunningBalance: true,
  // Accessibility
  highContrast: false,
  reducedMotion: false,
  screenReaderOptimized: false,
  keyboardNavigation: true,
  // Notifications
  emailNotifications: false,
  pushNotifications: false,
  budgetAlerts: false,
  transactionAlerts: false,
  alertThresholds: {
    budgetWarning: 80,
    budgetCritical: 95,
    lowBalance: 100,
  },
  // Privacy
  analyticsEnabled: false,
  dataSharing: false,
  cookieConsent: false,
  // Security
  sessionTimeout: 30,
  twoFactorEnabled: false,
  // Integrations
  integrations: {
    monarch: {
      enabled: false,
      autoSync: false,
      syncFrequency: "manual",
    },
    automation: {
      enabled: false,
      rules: false,
    },
  },
  // Budget
  budgetSettings: {
    defaultPeriod: "monthly",
    autoCarryover: false,
    showProgressBars: true,
    alertOnOverspend: true,
  },
  // Transactions
  transactionSettings: {
    defaultCategory: null,
    autoCategorization: false,
    duplicateDetection: true,
    requireNotes: false,
    defaultTags: [],
  },
  // Reports
  reportSettings: {
    defaultDateRange: "last30days",
    chartType: "bar",
    showTrends: true,
    exportFormat: "csv",
  },
  // Charts
  chartSettings: {
    defaultColors: [],
    animations: true,
    gridLines: true,
    legend: true,
    tooltips: true,
  },
  // Performance
  performanceSettings: {
    autoSave: false,
    autoSaveInterval: 60,
    cacheEnabled: true,
    dataRetention: 30,
  },
  // Backup
  backupSettings: {
    autoBackup: false,
    backupFrequency: "weekly",
    retentionPeriod: 30,
    cloudBackup: false,
  },
  // Family/Corporate
  multiUserSettings: {
    role: "admin",
    permissions: {
      canEditTransactions: true,
      canEditBudgets: true,
      canViewReports: true,
      canManageUsers: true,
    },
  },
}

const defaultSavedTransactionViews: SavedTransactionView[] = []

const forecastMonths = [
  "Jan 2025",
  "Feb 2025",
  "Mar 2025",
  "Apr 2025",
  "May 2025",
  "Jun 2025",
  "Jul 2025",
  "Aug 2025",
  "Sep 2025",
  "Oct 2025",
  "Nov 2025",
  "Dec 2025",
  "YTD",
]

const monthlyKeys = forecastMonths.filter((month) => month !== "YTD")

// Helper to clear all budget data for demo mode
export const resetBudgetStoreForDemo = () => {
  const store = useBudgetStore.getState()
  store.resetData()
}

const emptyForecastRecord = (initial: ForecastValue = 0): ForecastRecord => {
  const record: ForecastRecord = { YTD: initial }
  forecastMonths.forEach((month) => {
    record[month] = initial
  })
  return record
}

const emptyTotalsRecord = (): ForecastTotalsRecord => {
  const record: ForecastTotalsRecord = { YTD: 0 }
  forecastMonths.forEach((month) => {
    record[month] = 0
  })
  return record
}

const defaultForecastData: ForecastData = {
  income: emptyTotalsRecord(),
  categories: {},
  expenses: {},
  totals: {
    income: emptyTotalsRecord(),
    expenses: emptyTotalsRecord(),
    net: emptyTotalsRecord(),
  },
}

// Sample transactions
const sampleTransactions: Transaction[] = []
const demoTransactionDescriptions = new Set<string>([
  "Ad Spend",
  "Sell Mouse", 
  "App Store",
  "Salary",
  "Groceries",
  "Rent",
])
const demoAccountNames = new Set<string>([
  "Capital One",
  "Chase", 
  "Wells Fargo",
])
const demoCategoryIds = new Set([
  "salary",
  "freelance",
  "other-income",
  "housing",
  "rent",
  "utilities",
  "food",
  "groceries",
  "dining",
  "transportation",
  "car",
  "public",
  "entertainment",
  "subscriptions",
  "health",
  "medical",
  "personal",
  "clothing",
])
const STORAGE_VERSION = 8

export const useBudgetStore = create<BudgetStore>()(
  persist(
    (set, get) => ({
      transactions: [],
      categories: [],
      accounts: [],
      tags: [],
      budgetPeriods: [],
      budgets: [],
      settings: defaultSettings,
      savedTransactionViews: [],
      isLoading: false,
      error: null,
      forecastData: structuredClone(defaultForecastData),
      monthlyBudgetAllocations: {},

      setMonthlyBudgetAllocation: ({ year, month, section, rowId, value }) => {
        set((state) => {
          const next = structuredClone(state.monthlyBudgetAllocations ?? {})
          const yearData = next[year] ?? {}

          const entry: MonthlyBudgetEntry = yearData[month] ?? {
            income: {},
            expenses: {},
            goals: {},
            savings: {},
            total: 0,
          }

          const sectionData = { ...(entry[section] ?? {}) }
          sectionData[rowId] = Number.isFinite(value) ? value : 0

          const nextEntry: MonthlyBudgetEntry = {
            ...entry,
            [section]: sectionData,
          }

          const sum = (obj: Record<string, number>) => Object.values(obj).reduce((acc, v) => acc + (Number.isFinite(v) ? v : 0), 0)
          nextEntry.total = sum(nextEntry.income) - sum(nextEntry.expenses) - sum(nextEntry.goals) - sum(nextEntry.savings)

          next[year] = {
            ...yearData,
            [month]: nextEntry,
          }

          return { monthlyBudgetAllocations: next }
        })
      },

      renameMonthlyBudgetRow: (section, oldRowId, newRowId) => {
        if (!oldRowId || !newRowId || oldRowId === newRowId) return
        set((state) => {
          const next = structuredClone(state.monthlyBudgetAllocations ?? {})
          Object.keys(next).forEach((yearKey) => {
            const months = next[yearKey]
            Object.keys(months ?? {}).forEach((monthKey) => {
              const entry = months[monthKey]
              if (!entry?.[section]?.[oldRowId]) return
              const sectionMap = { ...(entry[section] ?? {}) }
              const existing = Number.isFinite(sectionMap[newRowId]) ? (sectionMap[newRowId] as number) : 0
              const moving = Number.isFinite(sectionMap[oldRowId]) ? (sectionMap[oldRowId] as number) : 0
              sectionMap[newRowId] = existing + moving
              delete sectionMap[oldRowId]
              months[monthKey] = { ...entry, [section]: sectionMap }
            })
          })
          return { monthlyBudgetAllocations: next }
        })
      },

      deleteMonthlyBudgetRow: (section, rowId) => {
        if (!rowId) return
        set((state) => {
          const next = structuredClone(state.monthlyBudgetAllocations ?? {})
          Object.keys(next).forEach((yearKey) => {
            const months = next[yearKey]
            Object.keys(months ?? {}).forEach((monthKey) => {
              const entry = months[monthKey]
              const sectionMap = { ...(entry?.[section] ?? {}) }
              if (!(rowId in sectionMap)) return
              delete sectionMap[rowId]
              months[monthKey] = { ...entry, [section]: sectionMap }
            })
          })
          return { monthlyBudgetAllocations: next }
        })
      },

      addTransactionView: (payload) => {
        try {
          const id = crypto.randomUUID()
          set((state) => ({
            savedTransactionViews: [...state.savedTransactionViews, { ...payload, id }],
          }))

          toast({
            title: "View saved",
            description: "Your filters have been stored for quick access.",
          })

          return id
        } catch (error) {
          toast({
            variant: "destructive",
            title: "Unable to save view",
            description: "Something went wrong while saving this filter preset.",
          })
          return ""
        }
      },

      updateTransactionView: (id, updates) => {
        try {
          set((state) => ({
            savedTransactionViews: state.savedTransactionViews.map((view) =>
              view.id === id
                ? {
                    ...view,
                    ...updates,
                    filters: updates.filters ? { ...view.filters, ...updates.filters } : view.filters,
                  }
                : view,
            ),
          }))

          toast({
            title: "View updated",
            description: "Saved view details have been updated.",
          })

          return true
        } catch (error) {
          toast({
            variant: "destructive",
            title: "Unable to update view",
            description: "Try again after refreshing the page.",
          })
          return false
        }
      },

      deleteTransactionView: (id) => {
        try {
          set((state) => ({
            savedTransactionViews: state.savedTransactionViews.filter((view) => view.id !== id),
          }))

          toast({
            title: "View deleted",
            description: "The filter preset has been removed.",
          })

          return true
        } catch (error) {
          toast({
            variant: "destructive",
            title: "Unable to delete view",
            description: "Please try again.",
          })
          return false
        }
      },

      // Transaction actions
      addTransaction: (transaction) => {
        try {
          const id = crypto.randomUUID()
          const now = new Date().toISOString()

          set((state) => ({
            transactions: [
              ...state.transactions,
              {
                ...transaction,
                id,
                createdAt: now,
                updatedAt: now,
              },
            ],
          }))

          toast({
            title: "Transaction added",
            description: "Transaction has been added successfully",
          })

          return id
        } catch (error) {
          set({ error: "Failed to add transaction" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to add transaction",
          })
          return ""
        }
      },

      updateTransaction: (id, transaction) => {
        try {
          const now = new Date().toISOString()

          set((state) => ({
            transactions: state.transactions.map((t) => (t.id === id ? { ...t, ...transaction, updatedAt: now } : t)),
          }))

          toast({
            title: "Transaction updated",
            description: "Transaction has been updated successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to update transaction" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to update transaction",
          })
          return false
        }
      },

      deleteTransaction: (id) => {
        try {
          set((state) => ({
            transactions: state.transactions.filter((t) => t.id !== id),
          }))

          toast({
            title: "Transaction deleted",
            description: "Transaction has been deleted successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to delete transaction" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to delete transaction",
          })
          return false
        }
      },

      bulkDeleteTransactions: (ids) => {
        try {
          set((state) => ({
            transactions: state.transactions.filter((t) => !ids.includes(t.id)),
          }))

          toast({
            title: "Transactions deleted",
            description: `${ids.length} transactions have been deleted`,
          })

          return true
        } catch (error) {
          set({ error: "Failed to delete transactions" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to delete transactions",
          })
          return false
        }
      },

      duplicateTransaction: (id) => {
        try {
          const transaction = get().transactions.find((t) => t.id === id)
          if (!transaction) return null

          const newId = crypto.randomUUID()
          const now = new Date().toISOString()

          set((state) => ({
            transactions: [
              ...state.transactions,
              {
                ...transaction,
                id: newId,
                description: `Copy of ${transaction.description}`,
                createdAt: now,
                updatedAt: now,
              },
            ],
          }))

          toast({
            title: "Transaction duplicated",
            description: "Transaction has been duplicated successfully",
          })

          return newId
        } catch (error) {
          set({ error: "Failed to duplicate transaction" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to duplicate transaction",
          })
          return null
        }
      },

      // Category actions
      addCategory: (category) => {
        try {
          const id = crypto.randomUUID()

          set((state) => ({
            categories: [...state.categories, { ...category, id }],
          }))

          toast({
            title: "Category added",
            description: "Category has been added successfully",
          })

          return id
        } catch (error) {
          set({ error: "Failed to add category" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to add category",
          })
          return ""
        }
      },

      updateCategory: (id, category) => {
        try {
          set((state) => ({
            categories: state.categories.map((c) => (c.id === id ? { ...c, ...category } : c)),
          }))

          toast({
            title: "Category updated",
            description: "Category has been updated successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to update category" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to update category",
          })
          return false
        }
      },

      deleteCategory: (id) => {
        try {
          // Check if category is used in transactions
          const transactions = get().transactions
          const hasTransactions = transactions.some((t) => t.categoryId === id)

          if (hasTransactions) {
            toast({
              variant: "destructive",
              title: "Cannot delete category",
              description: "This category is used in transactions",
            })
            return false
          }

          // Check if category has children
          const categories = get().categories
          const hasChildren = categories.some((c) => c.parentId === id)

          if (hasChildren) {
            toast({
              variant: "destructive",
              title: "Cannot delete category",
              description: "This category has subcategories",
            })
            return false
          }

          set((state) => ({
            categories: state.categories.filter((c) => c.id !== id),
          }))

          toast({
            title: "Category deleted",
            description: "Category has been deleted successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to delete category" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to delete category",
          })
          return false
        }
      },

      mergeCategories: (sourceId, targetId) => {
        try {
          // Update all transactions with sourceId to targetId
          set((state) => ({
            transactions: state.transactions.map((t) =>
              t.categoryId === sourceId ? { ...t, categoryId: targetId } : t,
            ),
          }))

          // Delete source category
          set((state) => ({
            categories: state.categories.filter((c) => c.id !== sourceId),
          }))

          toast({
            title: "Categories merged",
            description: "Categories have been merged successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to merge categories" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to merge categories",
          })
          return false
        }
      },

      updateForecastCategoryValue: (section, categoryName, month, value) => {
        if (month === "YTD") {
          return
        }

        set((state) => {
          const forecastData = structuredClone(state.forecastData)
          const sanitizedValue = Number.isFinite(value) ? value : 0

          if (section === "income") {
            const category = forecastData.categories[categoryName]
            if (!category) {
              return state
            }

            category[month] = sanitizedValue
            category["YTD"] = sumForecastValues(category)

            recalcIncomeAggregates(forecastData)
          } else {
            const category = forecastData.expenses[categoryName]
            if (!category) {
              return state
            }

            category[month] = sanitizedValue
            category["YTD"] = sumForecastValues(category)

            recalcExpenseAggregates(forecastData)
          }

          recalcNetTotals(forecastData)

          return { forecastData }
        })
      },

      addForecastCategory: (section, name) => {
        const trimmed = name.trim()
        if (!trimmed) {
          return
        }

        set((state) => {
          const forecastData = structuredClone(state.forecastData)

          if (section === "income") {
            if (forecastData.categories[trimmed]) {
              return state
            }
            forecastData.categories[trimmed] = createForecastRecord()
            recalcIncomeAggregates(forecastData)
          } else {
            if (forecastData.expenses[trimmed]) {
              return state
            }
            forecastData.expenses[trimmed] = createForecastRecord(0, true)
            recalcExpenseAggregates(forecastData)
          }

          recalcNetTotals(forecastData)
          return { forecastData }
        })
      },

      // Account actions
      addAccount: (account) => {
        try {
          const id = crypto.randomUUID()

          set((state) => ({
            accounts: [...state.accounts, { ...account, id }],
          }))

          toast({
            title: "Account added",
            description: "Account has been added successfully",
          })

          return id
        } catch (error) {
          set({ error: "Failed to add account" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to add account",
          })
          return ""
        }
      },

      updateAccount: (id, account) => {
        try {
          set((state) => ({
            accounts: state.accounts.map((a) => (a.id === id ? { ...a, ...account } : a)),
          }))

          toast({
            title: "Account updated",
            description: "Account has been updated successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to update account" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to update account",
          })
          return false
        }
      },

      deleteAccount: (id) => {
        try {
          // Check if account is used in transactions
          const transactions = get().transactions
          const hasTransactions = transactions.some((t) => t.accountId === id)

          if (hasTransactions) {
            toast({
              variant: "destructive",
              title: "Cannot delete account",
              description: "This account is used in transactions",
            })
            return false
          }

          set((state) => ({
            accounts: state.accounts.filter((a) => a.id !== id),
          }))

          toast({
            title: "Account deleted",
            description: "Account has been deleted successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to delete account" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to delete account",
          })
          return false
        }
      },

      // Tag actions
      addTag: (tag) => {
        try {
          const id = crypto.randomUUID()

          set((state) => ({
            tags: [...state.tags, { ...tag, id }],
          }))

          toast({
            title: "Tag added",
            description: "Tag has been added successfully",
          })

          return id
        } catch (error) {
          set({ error: "Failed to add tag" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to add tag",
          })
          return ""
        }
      },

      updateTag: (id, tag) => {
        try {
          set((state) => ({
            tags: state.tags.map((t) => (t.id === id ? { ...t, ...tag } : t)),
          }))

          toast({
            title: "Tag updated",
            description: "Tag has been updated successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to update tag" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to update tag",
          })
          return false
        }
      },

      deleteTag: (id) => {
        try {
          // Remove tag from all transactions
          set((state) => ({
            transactions: state.transactions.map((t) => {
              if (t.tags && t.tags.includes(id)) {
                return {
                  ...t,
                  tags: t.tags.filter((tagId) => tagId !== id),
                  updatedAt: new Date().toISOString(),
                }
              }
              return t
            }),
          }))

          // Delete tag
          set((state) => ({
            tags: state.tags.filter((t) => t.id !== id),
          }))

          toast({
            title: "Tag deleted",
            description: "Tag has been deleted successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to delete tag" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to delete tag",
          })
          return false
        }
      },

      // Budget actions
      loadBudgets: async (headers) => {
        try {
          set({ isLoading: true, error: null })

          const response = await fetch("/api/budgets", {
            headers: headers ?? {},
          })

          if (!response.ok) {
            const errorBody = await response.json().catch(() => null)
            throw new Error(errorBody?.error?.message || `Failed to load budgets (HTTP ${response.status})`)
          }

          const result = await response.json()
          set((state) => ({
            budgets: Array.isArray(result.data) ? result.data : state.budgets,
          }))
        } catch (error) {
          set({ error: "Failed to load budgets" })
          toast({
            variant: "destructive",
            title: "Error",
            description: error instanceof Error ? error.message : "Failed to load budgets",
          })
        } finally {
          set({ isLoading: false })
        }
      },

      addBudget: async (budget) => {
        try {
          set({ isLoading: true })

          const response = await fetch("/api/budgets", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(budget),
          })

          if (response.ok) {
            const result = await response.json()

            set((state) => ({
              budgets: [...state.budgets, result.data],
            }))

            toast({
              title: "Budget added",
              description: "Budget has been added successfully",
            })

            return result.data.id
          }

          if (response.status === 401 || response.status === 403) {
            const fallbackId = crypto.randomUUID()
            set((state) => ({
              budgets: [...state.budgets, { ...budget, id: fallbackId, createdAt: new Date().toISOString() }],
            }))

            toast({
              title: "Budget added locally",
              description: "Saved offline for this session until sync is available.",
            })

            return fallbackId
          }

          const errorBody = await response.json()
          throw new Error(errorBody.error?.message || "Failed to create budget")
        } catch (error) {
          set({ error: "Failed to add budget" })
          toast({
            variant: "destructive",
            title: "Error",
            description: error instanceof Error ? error.message : "Failed to add budget",
          })
          return ""
        } finally {
          set({ isLoading: false })
        }
      },

      updateBudget: (id, budget) => {
        try {
          set((state) => ({
            budgets: state.budgets.map((b) => (b.id === id ? { ...b, ...budget } : b)),
          }))

          toast({
            title: "Budget updated",
            description: "Budget has been updated successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to update budget" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to update budget",
          })
          return false
        }
      },

      deleteBudget: (id) => {
        try {
          set((state) => ({
            budgets: state.budgets.filter((b) => b.id !== id),
          }))

          toast({
            title: "Budget deleted",
            description: "Budget has been deleted successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to delete budget" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to delete budget",
          })
          return false
        }
      },

      // Budget period actions
      addBudgetPeriod: (period) => {
        try {
          const id = crypto.randomUUID()

          set((state) => ({
            budgetPeriods: [...state.budgetPeriods, { ...period, id }],
          }))

          toast({
            title: "Budget period added",
            description: "Budget period has been added successfully",
          })

          return id
        } catch (error) {
          set({ error: "Failed to add budget period" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to add budget period",
          })
          return ""
        }
      },

      updateBudgetPeriod: (id, period) => {
        try {
          set((state) => ({
            budgetPeriods: state.budgetPeriods.map((p) => (p.id === id ? { ...p, ...period } : p)),
          }))

          toast({
            title: "Budget period updated",
            description: "Budget period has been updated successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to update budget period" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to update budget period",
          })
          return false
        }
      },

      deleteBudgetPeriod: (id) => {
        try {
          // Check if budget period is used in budgets
          const budgets = get().budgets
          const hasBudgets = budgets.some((b) => b.periodId === id)

          if (hasBudgets) {
            toast({
              variant: "destructive",
              title: "Cannot delete budget period",
              description: "This budget period is used in budgets",
            })
            return false
          }

          set((state) => ({
            budgetPeriods: state.budgetPeriods.filter((p) => p.id !== id),
          }))

          toast({
            title: "Budget period deleted",
            description: "Budget period has been deleted successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to delete budget period" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to delete budget period",
          })
          return false
        }
      },

      // Settings actions
      updateSettings: (settings) => {
        try {
          set((state) => ({
            settings: {
              ...state.settings,
              ...settings,
            },
          }))

          return true
        } catch (error) {
          set({ error: "Failed to update settings" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to update settings",
          })
          return false
        }
      },

      // Data actions
      exportData: () => {
        try {
          const state = get()
          const data = {
            transactions: state.transactions,
            categories: state.categories,
            accounts: state.accounts,
            tags: state.tags,
            budgetPeriods: state.budgetPeriods,
            budgets: state.budgets,
            settings: state.settings,
            exportDate: new Date().toISOString(),
            version: "1.0.0",
          }

          return JSON.stringify(data)
        } catch (error) {
          set({ error: "Failed to export data" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to export data",
          })
          return ""
        }
      },

      importData: (data) => {
        try {
          const parsedData = JSON.parse(data)

          // Validate data structure
          if (!parsedData.transactions || !parsedData.categories || !parsedData.accounts) {
            toast({
              variant: "destructive",
              title: "Invalid data format",
              description: "The imported data is not in a valid format",
            })
            return false
          }

          set({
            transactions: parsedData.transactions || [],
            categories: parsedData.categories || [],
            accounts: parsedData.accounts || [],
            tags: parsedData.tags || [],
            budgetPeriods: parsedData.budgetPeriods || [],
            budgets: parsedData.budgets || [],
            settings: parsedData.settings || defaultSettings,
          })

          toast({
            title: "Data imported",
            description: "Data has been imported successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to import data" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to import data",
          })
          return false
        }
      },

      resetData: () => {
        try {
          set({
            transactions: [],
            categories: [],
            accounts: [],
            tags: [],
            budgetPeriods: [],
            budgets: [],
            settings: defaultSettings,
            forecastData: structuredClone(defaultForecastData),
            monthlyBudgetAllocations: {},
            savedTransactionViews: [],
            error: null,
          })

          toast({
            title: "Data reset",
            description: "All data has been reset to defaults",
          })

          return true
        } catch (error) {
          set({ error: "Failed to reset data" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to reset data",
          })
          const fallback = structuredClone(defaultForecastData)
          recalcNetTotals(fallback)

          return { forecastData: fallback }
        }
      },
    }),
    {
      name: "budget-storage",
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (persistedState: unknown, version) => {
        if (!persistedState || typeof persistedState !== "object") return persistedState
        if (envDemoMode()) {
          return {
            transactions: [],
            categories: defaultCategories,
            accounts: defaultAccounts,
            tags: defaultTags,
            budgetPeriods: defaultBudgetPeriods,
            budgets: defaultBudgets,
            settings: defaultSettings,
            monthlyBudgetAllocations: {},
            savedTransactionViews: defaultSavedTransactionViews,
          }
        }
        const typedState = persistedState as Partial<BudgetStore>
        if (version < STORAGE_VERSION) {
          const filteredTransactions =
            typedState.transactions
              ?.filter((transaction: Transaction) => !demoTransactionDescriptions.has(transaction.description))
              .map((transaction: Transaction) =>
                transaction.categoryId && demoCategoryIds.has(transaction.categoryId)
                  ? { ...transaction, categoryId: transaction.amount < 0 ? "expenses" : "income" }
                  : transaction,
              ) || []

          const filteredAccounts =
            typedState.accounts?.filter((account: Account) => !demoAccountNames.has(account.name)) || []

          let filteredCategories =
            typedState.categories?.filter(
              (category: Category) => category.id === "income" || category.id === "expenses" || !demoCategoryIds.has(category.id),
            ) || []

          const filteredTags =
            typedState.tags?.filter((tag: Tag) => !demoTagNames.has(tag.name)) || []

          if (!filteredCategories.find((category) => category.id === "income")) {
            filteredCategories = [...filteredCategories, defaultCategories.find((c) => c.id === "income")!]
          }

          if (!filteredCategories.find((category) => category.id === "expenses")) {
            filteredCategories = [...filteredCategories, defaultCategories.find((c) => c.id === "expenses")!]
          }

          return {
            ...typedState,
            transactions: filteredTransactions,
            accounts: filteredAccounts,
            categories: filteredCategories,
            tags: filteredTags,
            monthlyBudgetAllocations: {},
            savedTransactionViews: typedState.savedTransactionViews ?? defaultSavedTransactionViews,
          }
        }
        return typedState
      },
      partialize: (state) => ({
        transactions: state.transactions,
        categories: state.categories,
        accounts: state.accounts,
        tags: state.tags,
        budgetPeriods: state.budgetPeriods,
        budgets: state.budgets,
        settings: state.settings,
        monthlyBudgetAllocations: state.monthlyBudgetAllocations,
        savedTransactionViews: state.savedTransactionViews,
      }),
      onRehydrateStorage: () => {
        return (state) => {
          if (state) {
            state.isLoading = false
          }
        }
      },
    },
  ),
)

function sumForecastValues(record: ForecastRecord): number {
  return monthlyKeys.reduce((sum, month) => {
    const value = record[month]
    return sum + (typeof value === "number" ? value : 0)
  }, 0)
}

function recalcIncomeAggregates(data: ForecastData) {
  monthlyKeys.forEach((month) => {
    let monthSum = 0
    Object.values(data.categories).forEach((category) => {
      const value = category[month]
      monthSum += typeof value === "number" ? value : 0
    })
    data.income[month] = monthSum
    data.totals.income[month] = monthSum
  })

  data.income.YTD = monthlyKeys.reduce((sum, month) => sum + data.income[month], 0)
  data.totals.income.YTD = data.income.YTD
}

function recalcExpenseAggregates(data: ForecastData) {
  monthlyKeys.forEach((month) => {
    let monthSum = 0
    Object.values(data.expenses).forEach((category) => {
      const value = category[month]
      monthSum += typeof value === "number" ? value : 0
    })
    data.totals.expenses[month] = monthSum
  })

  data.totals.expenses.YTD = monthlyKeys.reduce((sum, month) => sum + data.totals.expenses[month], 0)
}

function createForecastRecord(initialValue = 0, allowDash = false): ForecastRecord {
  const record: ForecastRecord = { YTD: allowDash ? "-" : initialValue * monthlyKeys.length }
  monthlyKeys.forEach((month) => {
    record[month] = allowDash ? (initialValue || "-") : initialValue
  })
  return record
}

function recalcNetTotals(data: ForecastData) {
  monthlyKeys.forEach((month) => {
    data.totals.net[month] = data.totals.income[month] - data.totals.expenses[month]
  })

  data.totals.net.YTD = data.totals.income.YTD - data.totals.expenses.YTD
}

