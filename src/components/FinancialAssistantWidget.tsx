"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Bot, MessageCircle, Send, Sparkles, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { useAuth } from "@/hooks/use-auth"
import { useBudgetStore } from "@/hooks/use-budget-store"
import { useGoalsStore } from "@/hooks/use-goals-store"
import { useRecurringSummary } from "@/hooks/use-recurring-store"
import { useFinancialAssistantStore } from "@/hooks/use-financial-assistant-store"

import type { AssistantAction, AssistantChatRequest, AssistantMessage } from "@/types/assistant"
import type { FamilyMember } from "@/lib/schemas"

const MAX_HISTORY = 12
const MAX_RECENT_TRANSACTIONS = 25

function buildSnapshot(params: {
  recurringSummary: { income: number; expenses: number; creditCards: number }
  familyMembers?: FamilyMember[]
}) {
  const { accounts, categories, transactions, settings } = useBudgetStore.getState()
  const { goals } = useGoalsStore.getState()

  const categoriesById = new Map(categories.map((c) => [c.id, c.name]))
  const accountsById = new Map(accounts.map((a) => [a.id, a.name]))

  const recentTransactions = [...transactions]
    .filter(tx => tx.date)
    .sort((a, b) => new Date(b.date!).getTime() - new Date(a.date!).getTime())
    .slice(0, MAX_RECENT_TRANSACTIONS)
    .map((t) => ({
      id: t.id,
      date: t.date!,
      description: t.description,
      amount: t.amount,
      category: categoriesById.get(t.categoryId) ?? "Uncategorized",
      account: accountsById.get(t.accountId) ?? "Unknown",
    }))

  const categoryTotalsMap = new Map<string, number>()
  for (const t of transactions) {
    const category = categoriesById.get(t.categoryId) ?? "Uncategorized"
    categoryTotalsMap.set(category, (categoryTotalsMap.get(category) ?? 0) + t.amount)
  }

  const categoryTotals = [...categoryTotalsMap.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
    .slice(0, 12)

  const budgets = useBudgetStore
    .getState()
    .budgets.map((b) => {
      const category = categoriesById.get(b.categoryId)
      const spent = transactions
        .filter((t) => t.categoryId === b.categoryId && t.amount < 0)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0)

      return {
        category,
        amount: b.amount,
        spent,
      }
    })

  const snapshotGoals = goals.slice(0, 12).map((g) => ({
    name: g.name,
    targetAmount: g.targetAmount,
    currentAmount: g.currentAmount,
    targetDate: g.targetDate,
  }))

  const familyMembers = (params.familyMembers ?? []).slice(0, 20).map((member) => ({
    name: member.name,
    relationship: member.relationship,
    group: (member as any).group?.name,
  }))

  return {
    currency: settings.currency,
    accounts: accounts.map((a) => ({ id: a.id, name: a.name, type: a.type, balance: a.balance })),
    recentTransactions,
    categoryTotals,
    recurringSummary: params.recurringSummary,
    budgets,
    goals: snapshotGoals,
    familyMembers,
  }
}

async function sendAssistantMessage(params: {
  message: string
  history: Array<{ role: "user" | "assistant"; content: string }>
  walletAuthHeaders?: Record<string, string> | null
  recurringSummary: { income: number; expenses: number; creditCards: number }
  familyMembers?: FamilyMember[]
}) {
  const payload: AssistantChatRequest = {
    message: params.message,
    history: params.history,
    snapshot: buildSnapshot({ recurringSummary: params.recurringSummary, familyMembers: params.familyMembers }),
  }

  const res = await fetch("/api/assistant/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(params.walletAuthHeaders ?? {}),
    },
    body: JSON.stringify(payload),
  })

  const json = (await res.json()) as unknown
  if (!res.ok) {
    const errorMessage =
      typeof json === "object" && json && "error" in json && typeof (json as any).error?.message === "string"
        ? (json as any).error.message
        : "Failed to reach assistant"
    throw new Error(errorMessage)
  }

  return json as { success: true; data: { reply: string; actions?: AssistantAction[] } }
}

export function FinancialAssistantWidget() {
  return null
}

function FinancialAssistantPanel({
  onRequestClose,
}: {
  onRequestClose?: () => void
}) {
  const router = useRouter()
  const { walletAuthHeaders, isAuthenticated, getWalletAuthHeaders } = useAuth()
  const recurringSummary = useRecurringSummary()
  const { presets, messages, addMessage } = useFinancialAssistantStore()
  const [input, setInput] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([])

  const scrollRef = useRef<HTMLDivElement | null>(null)

  const history = useMemo(() => {
    return messages
      .filter((m) => m.id !== "seed")
      .slice(-MAX_HISTORY)
      .map((m) => ({ role: m.role, content: m.content }))
  }, [messages])

  useEffect(() => {
    const id = window.setTimeout(() => {
      scrollRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
    }, 50)
    return () => window.clearTimeout(id)
  }, [messages.length])

  useEffect(() => {
    const loadFamily = async () => {
      if (!isAuthenticated) {
        setFamilyMembers([])
        return
      }

      try {
        const headers = await getWalletAuthHeaders()
        const res = await fetch("/api/family-members?page=1&limit=25", { headers })
        const json = (await res.json()) as { success?: boolean; data?: FamilyMember[] }
        if (!res.ok || !json.success || !Array.isArray(json.data)) {
          setFamilyMembers([])
          return
        }
        setFamilyMembers(json.data)
      } catch {
        setFamilyMembers([])
      }
    }

    void loadFamily()
  }, [getWalletAuthHeaders, isAuthenticated])

  const runAction = (action: AssistantAction) => {
    if (action.type === "navigate") {
      onRequestClose?.()
      router.push(action.href)
      return
    }

    if (action.type === "external") {
      window.open(action.href, "_blank", "noopener,noreferrer")
    }
  }

  const submit = async (value: string) => {
    const trimmed = value.trim()
    if (!trimmed || isSending) return

    if (!isAuthenticated || !walletAuthHeaders) {
      const now = new Date().toISOString()
      addMessage({
        id: `assistant_auth_${now}`,
        role: "assistant",
        content: "Connect your wallet to enable the Financial Assistant.",
        createdAt: now,
      })
      setInput("")
      return
    }

    const now = new Date().toISOString()
    const userMsg: AssistantMessage = {
      id: `user_${now}`,
      role: "user",
      content: trimmed,
      createdAt: now,
    }

    addMessage(userMsg)
    setInput("")

    setIsSending(true)
    try {
      const response = await sendAssistantMessage({
        message: trimmed,
        history,
        walletAuthHeaders,
        recurringSummary,
        familyMembers,
      })

      const assistantMsg: AssistantMessage = {
        id: `assistant_${Date.now()}`,
        role: "assistant",
        content: response.data.reply,
        createdAt: new Date().toISOString(),
        actions: response.data.actions,
      }

      addMessage(assistantMsg)
    } catch (error) {
      const errMsg: AssistantMessage = {
        id: `assistant_error_${Date.now()}`,
        role: "assistant",
        content: error instanceof Error ? error.message : "Something went wrong sending your message.",
        createdAt: new Date().toISOString(),
      }
      addMessage(errMsg)
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="flex h-full flex-col rounded-2xl border border-border/60 bg-card/80 backdrop-blur-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/40">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight">Financial Assistant</p>
              <p className="text-xs text-muted-foreground leading-tight">AI insights based on your budgets and activity</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onRequestClose} aria-label="Close assistant">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="px-4 pt-3 pb-2 shrink-0">
          <div className="flex flex-wrap gap-2">
            {presets.map((preset) => (
              <Button
                key={preset.id}
                variant="outline"
                size="sm"
                className="h-8 px-3 text-xs"
                onClick={() => {
                  void submit(preset.prompt)
                }}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-hidden px-2 pb-2">
          <ScrollArea className="h-full px-2" hideScrollbar>
            <div className="space-y-3 py-2">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "rounded-2xl px-4 py-3 text-sm border",
                    m.role === "user"
                      ? "ml-10 bg-primary text-primary-foreground border-primary/40"
                      : "mr-10 bg-muted/40 border-border/40",
                  )}
                >
                  <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                  {m.actions && m.actions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {m.actions.map((action) => (
                        <Button
                          key={`${m.id}_${action.href}`}
                          size="sm"
                          variant={action.type === "navigate" ? "default" : "outline"}
                          className="h-8"
                          onClick={() => runAction(action)}
                        >
                          {action.label}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div ref={scrollRef} />
            </div>
          </ScrollArea>
        </div>

        <div className="border-t border-border/40 p-3 shrink-0">
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              void submit(input)
            }}
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about spending, budgets, goals, or family..."
              className="h-11"
              disabled={isSending}
            />
            <Button type="submit" className="h-11 px-4" disabled={isSending || input.trim().length === 0}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}

export { FinancialAssistantPanel }
