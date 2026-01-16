export type AssistantRole = "user" | "assistant" | "system"

export type AssistantActionType = "navigate" | "external"

export type AssistantAction = {
  type: AssistantActionType
  label: string
  href: string
}

export type AssistantMessage = {
  id: string
  role: Exclude<AssistantRole, "system">
  content: string
  createdAt: string
  actions?: AssistantAction[]
}

export type AssistantDataSnapshot = {
  currency?: string
  accounts?: Array<{ id: string; name: string; type?: string; balance: number }>
  recentTransactions?: Array<{ id: string; date: string; description: string; amount: number; category?: string; account?: string }>
  categoryTotals?: Array<{ category: string; amount: number }>
  recurringSummary?: { income: number; expenses: number; creditCards: number }
  budgets?: Array<{ category?: string; amount: number; spent?: number }>
  goals?: Array<{ name: string; targetAmount: number; currentAmount: number; targetDate?: string }>
  familyMembers?: Array<{ name: string; relationship: string; group?: string }>
}

export type AssistantChatRequest = {
  message: string
  history?: Array<Pick<AssistantMessage, "role" | "content">>
  snapshot?: AssistantDataSnapshot
}

export type AssistantChatResponse = {
  success: true
  data: {
    reply: string
    actions?: AssistantAction[]
  }
}
