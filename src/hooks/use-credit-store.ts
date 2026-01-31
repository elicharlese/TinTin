import { create } from "zustand"
import { persist } from "zustand/middleware"

export type CreditBureau = "Experian" | "TransUnion" | "Equifax"
export type CreditImpact = "positive" | "negative" | "neutral"

export type CreditScore = {
  bureau: CreditBureau
  score: number
  date: string
  range: {
    min: number
    max: number
  }
}

export type CreditFactor = {
  id: string
  name: string
  status: "excellent" | "good" | "fair" | "poor"
  impact: CreditImpact
  description: string
  recommendations: string[]
  score: number
}

export type CreditAccount = {
  id: string
  name: string
  type: "credit_card" | "loan" | "mortgage" | "auto_loan" | "student_loan" | "other"
  balance: number
  creditLimit?: number
  utilization?: number
  openDate: string
  paymentStatus: "current" | "late_30" | "late_60" | "late_90" | "collections"
  lastReported: string
}

export type CreditActivity = {
  id: string
  date: string
  title: string
  description: string
  impact: CreditImpact
  changeAmount?: number
}

export type CreditGoal = {
  id: string
  title: string
  targetScore: number
  currentScore: number
  startDate: string
  targetDate: string
  completed: boolean
  steps: {
    id: string
    description: string
    completed: boolean
  }[]
}

export type CreditProduct = {
  id: string
  name: string
  provider: string
  type: "secured_card" | "credit_builder" | "loan" | "monitoring"
  description: string
  benefits: string[]
  requirements: string[]
  sponsored: boolean
  url: string
}

type CreditSettings = {
  preferredBureau: CreditBureau
  lastRefresh: string | null
}

type CreditStore = {
  scores: CreditScore[]
  feed: CreditActivity[]
  factors: CreditFactor[]
  accounts: CreditAccount[]
  goals: CreditGoal[]
  products: CreditProduct[]
  settings: CreditSettings
  // Actions
  refreshCreditData: () => Promise<void>
  addGoal: (goal: CreditGoal) => void
  updateGoal: (id: string, goal: Partial<CreditGoal>) => void
  deleteGoal: (id: string) => void
}

const sampleFactors: CreditFactor[] = []

const sampleAccounts: CreditAccount[] = []

const sampleActivities: CreditActivity[] = []

const sampleGoals: CreditGoal[] = []

const sampleProducts: CreditProduct[] = []

const defaultSettings: CreditSettings = {
  preferredBureau: "Experian",
  lastRefresh: null,
}

const CREDIT_STORAGE_VERSION = 2

export const useCreditStore = create<CreditStore>()(
  persist(
    (set, get) => ({
      scores: [],
      feed: sampleActivities,
      factors: sampleFactors,
      accounts: sampleAccounts,
      goals: sampleGoals,
      products: sampleProducts,
      settings: defaultSettings,

      refreshCreditData: async () => {
        try {
          const res = await fetch("/api/plaid/credit-data")
          if (!res.ok) throw new Error("Failed to fetch credit data")
          const data = await res.json()

          set((state) => ({
            scores: Array.isArray(data.scores) ? data.scores : [],
            accounts: Array.isArray(data.accounts) ? data.accounts : [],
            factors: Array.isArray(data.factors) ? data.factors : [],
            feed: Array.isArray(data.feed) ? data.feed : state.feed,
            settings: {
              ...state.settings,
              lastRefresh: new Date().toISOString(),
            },
          }))
        } catch (error) {
          // keep existing state but update lastRefresh attempt
          set((state) => ({
            settings: {
              ...state.settings,
              lastRefresh: new Date().toISOString(),
            },
          }))
        }
      },

      addGoal: (goal) =>
        set((state) => ({
          goals: [...state.goals, goal],
        })),

      updateGoal: (id, goal) =>
        set((state) => ({
          goals: state.goals.map((g) => (g.id === id ? { ...g, ...goal } : g)),
        })),

      deleteGoal: (id) =>
        set((state) => ({
          goals: state.goals.filter((g) => g.id !== id),
        })),
    }),
    {
      name: "credit-storage",
      version: CREDIT_STORAGE_VERSION,
      migrate: (persistedState: unknown, version) => {
        if (!persistedState || typeof persistedState !== "object") return persistedState
        if (version >= CREDIT_STORAGE_VERSION) return persistedState
        return {
          scores: [],
          feed: [],
          factors: [],
          accounts: [],
          goals: [],
          products: [],
          settings: defaultSettings,
        }
      },
    },
  ),
)
