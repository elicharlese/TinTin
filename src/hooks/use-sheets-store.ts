"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

export type SheetViewMode = "monthly" | "yearly"

export interface Sheet {
  id: string
  name: string
  viewMode: SheetViewMode
  createdAt: string
  updatedAt: string
}

interface SheetsStore {
  sheets: Sheet[]
  activeSheetId: string | null
  addSheet: (payload?: { name?: string; viewMode?: SheetViewMode }) => string
  renameSheet: (id: string, name: string) => void
  deleteSheet: (id: string) => void
  setActiveSheetId: (id: string | null) => void
  setViewMode: (id: string, viewMode: SheetViewMode) => void
}

const makeSheet = (name: string, viewMode: SheetViewMode): Sheet => {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    name,
    viewMode,
    createdAt: now,
    updatedAt: now,
  }
}

const defaultSheet = makeSheet("Sheet 1", "monthly")

export const useSheetsStore = create<SheetsStore>()(
  persist(
    (set, get) => ({
      sheets: [defaultSheet],
      activeSheetId: defaultSheet.id,

      addSheet: (payload) => {
        const name = payload?.name?.trim() || `Sheet ${get().sheets.length + 1}`
        const viewMode = payload?.viewMode ?? "monthly"
        const sheet = makeSheet(name, viewMode)
        set((state) => ({ sheets: [...state.sheets, sheet], activeSheetId: sheet.id }))
        return sheet.id
      },

      renameSheet: (id, name) => {
        if (!name.trim()) return
        set((state) => ({
          sheets: state.sheets.map((sheet) => (sheet.id === id ? { ...sheet, name: name.trim(), updatedAt: new Date().toISOString() } : sheet)),
        }))
      },

      deleteSheet: (id) => {
        set((state) => {
          const nextSheets = state.sheets.filter((sheet) => sheet.id !== id)
          const nextActive = state.activeSheetId === id ? nextSheets[0]?.id ?? null : state.activeSheetId
          return { sheets: nextSheets, activeSheetId: nextActive }
        })
      },

      setActiveSheetId: (id) => set({ activeSheetId: id }),

      setViewMode: (id, viewMode) => {
        set((state) => ({
          sheets: state.sheets.map((sheet) => (sheet.id === id ? { ...sheet, viewMode, updatedAt: new Date().toISOString() } : sheet)),
        }))
      },
    }),
    {
      name: "tintin-sheets-store",
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
)

export const getActiveSheet = (state: SheetsStore): Sheet | null =>
  state.sheets.find((sheet) => sheet.id === state.activeSheetId) ?? null
