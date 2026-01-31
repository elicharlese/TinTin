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
  description?: string
  referenceUrl?: string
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

const defaultGoals: Goal[] = []

const STORAGE_VERSION = 4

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
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (persistedState: unknown, version) => {
        if (!persistedState || typeof persistedState !== "object") return persistedState
        const typedState = persistedState as Partial<GoalsStore>
        const demoNames = new Set(["Car", "Airbnb", "House", "Apartment"])
        const demoIds = new Set(["emergency-fund", "vacation", "investment"])

        const stripDemo = (goals: Goal[] | undefined) =>
          Array.isArray(goals)
            ? goals.filter((goal) =>
                goal &&
                typeof goal === "object" &&
                !demoIds.has((goal as Goal).id) &&
                !demoNames.has((goal as Goal).name) &&
                !("imageUrl" in goal && typeof (goal as Goal).imageUrl === "string" && (goal as Goal).imageUrl?.includes("/placeholder.svg")),
              )
            : []

        if (version < STORAGE_VERSION) {
          return {
            ...typedState,
            goals: [],
          }
        }

        return {
          ...typedState,
          goals: stripDemo(typedState.goals as Goal[] | undefined),
        }
      },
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