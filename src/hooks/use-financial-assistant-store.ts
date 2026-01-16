"use client"

import { create } from "zustand"

import type { AssistantMessage } from "@/types/assistant"

type Preset = {
  id: string
  label: string
  prompt: string
}

type FinancialAssistantState = {
  isOpen: boolean
  messages: AssistantMessage[]
  presets: Preset[]
  setOpen: (open: boolean) => void
  toggleOpen: () => void
  reset: () => void
  addMessage: (message: AssistantMessage) => void
  replaceMessages: (messages: AssistantMessage[]) => void
}

const defaultPresets: Preset[] = [
  {
    id: "cash_flow",
    label: "Cash flow summary",
    prompt: "Summarize my cash flow and highlight any concerns.",
  },
  {
    id: "spend_categories",
    label: "Top spending categories",
    prompt: "What are my top spending categories recently, and how can I reduce them?",
  },
  {
    id: "recurring_risk",
    label: "Recurring & subscriptions",
    prompt: "Review my recurring items and suggest optimizations.",
  },
  {
    id: "unreviewed",
    label: "Unreviewed / uncategorized",
    prompt: "Do I have any unreviewed or uncategorized transactions? What should I fix first?",
  },
  {
    id: "help",
    label: "Help & Support",
    prompt: "I need help. Point me to documentation, community forum, and contact support.",
  },
]

const seedMessage: AssistantMessage = {
  id: "seed",
  role: "assistant",
  content:
    "Hi! I’m your TinTin financial assistant. Ask me about your spending, cash flow, and recurring items—or say ‘help’ to get support links.",
  createdAt: new Date().toISOString(),
}

export const useFinancialAssistantStore = create<FinancialAssistantState>()((set) => ({
  isOpen: false,
  messages: [seedMessage],
  presets: defaultPresets,
  setOpen: (open) => set({ isOpen: open }),
  toggleOpen: () => set((state) => ({ isOpen: !state.isOpen })),
  reset: () => set({ messages: [seedMessage] }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  replaceMessages: (messages) => set({ messages }),
}))

export type { Preset }
