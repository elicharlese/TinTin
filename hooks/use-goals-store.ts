"use client"

import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"
import { toast } from "@/components/ui/use-toast"

export interface Goal {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  targetDate: string
  category: string
  icon: "target" | "trending-up" | "piggy-bank"
  notes?: string
  imageUrl?: string
  createdAt: string
  updatedAt: string
}

interface GoalsStore {
  goals: Goal[]
  isLoading: boolean
  error: string | null

  // Actions
  addGoal: (goal: Omit<Goal, "id" | "createdAt" | "updatedAt">) => string
  updateGoal: (id: string, goal: Partial<Omit<Goal, "id" | "createdAt" | "updatedAt">>) => boolean
  deleteGoal: (id: string) => boolean
  resetGoals: () => void
}

// Default goals (same as the mock data from goals-page.tsx)
const defaultGoals: Goal[] = [
  {
    id: "emergency-fund",
    name: "Emergency Fund",
    targetAmount: 10000,
    currentAmount: 5000,
    targetDate: new Date(2023, 11, 31).toISOString(),
    category: "Savings",
    icon: "target",
    notes: "Build up 3 months of living expenses",
    imageUrl: "/placeholder.svg?height=100&width=200",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "vacation",
    name: "Summer Vacation",
    targetAmount: 3000,
    currentAmount: 1200,
    targetDate: new Date(2023, 5, 15).toISOString(),
    category: "Travel",
    icon: "target",
    notes: "Trip to Hawaii",
    imageUrl: "/placeholder.svg?height=100&width=200&text=Hawaii",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "investment",
    name: "Investment Portfolio",
    targetAmount: 50000,
    currentAmount: 15000,
    targetDate: new Date(2025, 0, 1).toISOString(),
    category: "Investment",
    icon: "trending-up",
    imageUrl: "/placeholder.svg?height=100&width=200&text=Investments",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

export const useGoalsStore = create<GoalsStore>()(
  persist(
    (set, get) => ({
      goals: defaultGoals,
      isLoading: false,
      error: null,

      addGoal: (goal) => {
        try {
          const id = crypto.randomUUID()
          const now = new Date().toISOString()

          set((state) => ({
            goals: [
              ...state.goals,
              {
                ...goal,
                id,
                createdAt: now,
                updatedAt: now,
              },
            ],
          }))

          toast({
            title: "Goal added",
            description: "Your new financial goal has been added successfully",
          })

          return id
        } catch (error) {
          set({ error: "Failed to add goal" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to add goal",
          })
          return ""
        }
      },

      updateGoal: (id, goal) => {
        try {
          const now = new Date().toISOString()

          set((state) => ({
            goals: state.goals.map((g) => (g.id === id ? { ...g, ...goal, updatedAt: now } : g)),
          }))

          toast({
            title: "Goal updated",
            description: "Your financial goal has been updated successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to update goal" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to update goal",
          })
          return false
        }
      },

      deleteGoal: (id) => {
        try {
          set((state) => ({
            goals: state.goals.filter((g) => g.id !== id),
          }))

          toast({
            title: "Goal deleted",
            description: "Your financial goal has been deleted successfully",
          })

          return true
        } catch (error) {
          set({ error: "Failed to delete goal" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to delete goal",
          })
          return false
        }
      },

      resetGoals: () => {
        try {
          set({
            goals: defaultGoals,
            error: null,
          })

          toast({
            title: "Goals reset",
            description: "All goals have been reset to defaults",
          })
        } catch (error) {
          set({ error: "Failed to reset goals" })
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to reset goals",
          })
        }
      },
    }),
    {
      name: "goals-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        goals: state.goals,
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