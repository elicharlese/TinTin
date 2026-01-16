import type React from "react"
import { create } from "zustand"

export type SearchResultType = "transaction" | "account" | "category" | "tag" | "budget" | "goal"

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
  walletAddress: string | null
  setUserContext: (context: { walletAddress?: string | null }) => void
  setQuery: (query: string) => void
  search: (query: string, authHeaders?: Record<string, string>) => Promise<void>
  clearSearch: () => void
}

export const useSearchStore = create<SearchState>((set, get) => ({
  query: "",
  results: [],
  isSearching: false,
  walletAddress: null,

  setUserContext: (context) => {
    set({ walletAddress: context.walletAddress ?? null })
  },

  setQuery: (query: string) => {
    set({ query })
  },

  search: async (query: string, authHeaders?: Record<string, string>) => {
    const normalized = query.trim()
    if (normalized.length < 2) {
      set({ results: [], isSearching: false })
      return
    }

    set({ isSearching: true })
    try {
      const walletAddress = get().walletAddress
      const res = await fetch(`/api/search?q=${encodeURIComponent(normalized)}&limit=20`, {
        headers: {
          ...(walletAddress ? { "x-wallet-address": walletAddress } : {}),
          ...(authHeaders ?? {}),
        },
      })

      if (!res.ok) {
        set({ results: [], isSearching: false })
        return
      }

      const json = (await res.json()) as { success?: boolean; data?: SearchResult[] }
      set({ results: (json.data ?? []).slice(0, 10), isSearching: false })
    } catch {
      set({ results: [], isSearching: false })
    }
  },

  clearSearch: () => {
    set({ query: "", results: [] })
  },
}))

