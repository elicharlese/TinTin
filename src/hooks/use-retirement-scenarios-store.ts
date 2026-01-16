"use client"

import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

import type { RetirementScenario, RetirementScenarioInputs, RetirementScenarioResults } from "@/types/RetirementScenario"

type RetirementScenariosStore = {
  scenarios: RetirementScenario[]
  addScenario: (params: { name?: string; inputs: RetirementScenarioInputs; results: RetirementScenarioResults }) => string
  deleteScenario: (id: string) => void
  clearScenarios: () => void
}

const STORAGE_VERSION = 1

export const useRetirementScenariosStore = create<RetirementScenariosStore>()(
  persist(
    (set) => ({
      scenarios: [],
      addScenario: ({ name, inputs, results }) => {
        const id = crypto.randomUUID()
        const createdAt = new Date().toISOString()

        const scenario: RetirementScenario = {
          id,
          name: name ?? `Scenario ${new Date().toLocaleString()}`,
          createdAt,
          inputs,
          results,
        }

        set((state) => ({
          scenarios: [scenario, ...state.scenarios],
        }))

        return id
      },
      deleteScenario: (id) =>
        set((state) => ({
          scenarios: state.scenarios.filter((s) => s.id !== id),
        })),
      clearScenarios: () => set({ scenarios: [] }),
    }),
    {
      name: "retirement-scenarios",
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
