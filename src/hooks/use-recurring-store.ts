import { create } from "zustand"
import { persist } from "zustand/middleware"

export type RecurringTransaction = {
  id: string
  name: string
  amount: number
  type: "income" | "expense" | "credit"
  category?: string
  account?: string
  nextDate: Date
  frequency: "daily" | "weekly" | "monthly" | "yearly"
  isActive: boolean
  syncedVia?: string
  daysUntilNext?: number
}

type RecurringStore = {
  recurringTransactions: RecurringTransaction[]
  addRecurringTransaction: (transaction: Omit<RecurringTransaction, "id">) => void
  updateRecurringTransaction: (id: string, transaction: Partial<RecurringTransaction>) => void
  deleteRecurringTransaction: (id: string) => void
}

const STORAGE_VERSION = 2

export const useRecurringStore = create<RecurringStore>()(
  persist(
    (set) => ({
      recurringTransactions: [],
      addRecurringTransaction: (transaction) =>
        set((state) => ({
          recurringTransactions: [
            ...state.recurringTransactions,
            { ...transaction, id: Math.random().toString(36).substring(2, 9) },
          ],
        })),
      updateRecurringTransaction: (id, transaction) =>
        set((state) => ({
          recurringTransactions: state.recurringTransactions.map((t) => (t.id === id ? { ...t, ...transaction } : t)),
        })),
      deleteRecurringTransaction: (id) =>
        set((state) => ({
          recurringTransactions: state.recurringTransactions.filter((t) => t.id !== id),
        })),
    }),
    {
      name: "recurring-transactions",
      version: STORAGE_VERSION,
      migrate: (persistedState, version) => {
        if (!persistedState) return persistedState
        if (version < STORAGE_VERSION) {
          return {
            ...persistedState,
            recurringTransactions: [],
          }
        }
        return persistedState
      },
    },
  ),
)

export const useRecurringSummary = () => {
  const { recurringTransactions } = useRecurringStore()

  const income = recurringTransactions
    .filter((t) => t.type === "income" && t.isActive)
    .reduce((sum, t) => sum + t.amount, 0)

  const expenses = recurringTransactions
    .filter((t) => t.type === "expense" && t.isActive)
    .reduce((sum, t) => sum + t.amount, 0)

  const creditCards = recurringTransactions
    .filter((t) => t.type === "credit" && t.isActive)
    .reduce((sum, t) => sum + t.amount, 0)

  return {
    income,
    expenses,
    creditCards,
    incomePaid: 0,
    expensesPaid: 0,
    creditCardsPaid: 0,
    incomeRemaining: income,
    expensesRemaining: expenses,
    creditCardsRemaining: creditCards,
  }
}

