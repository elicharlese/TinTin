import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

import { createApiHandler, ApiError, validateBody } from "@/lib/api-utils"
import { getUserFromRequest } from "@/lib/auth-utils"

import type { AssistantAction } from "@/types/assistant"

const ChatRequestSchema = z.object({
  message: z.string().min(1).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(4000),
      }),
    )
    .optional(),
  snapshot: z
    .object({
      currency: z.string().optional(),
      accounts: z
        .array(
          z.object({
            id: z.string(),
            name: z.string(),
            type: z.string().optional(),
            balance: z.number(),
          }),
        )
        .optional(),
      recentTransactions: z
        .array(
          z.object({
            id: z.string(),
            date: z.string(),
            description: z.string(),
            amount: z.number(),
            category: z.string().optional(),
            account: z.string().optional(),
          }),
        )
        .optional(),
      categoryTotals: z
        .array(
          z.object({
            category: z.string(),
            amount: z.number(),
          }),
        )
        .optional(),
      recurringSummary: z
        .object({
          income: z.number(),
          expenses: z.number(),
          creditCards: z.number(),
        })
        .optional(),

      budgets: z
        .array(
          z.object({
            category: z.string().optional(),
            amount: z.number(),
            spent: z.number().optional(),
          }),
        )
        .optional(),

      goals: z
        .array(
          z.object({
            name: z.string(),
            targetAmount: z.number(),
            currentAmount: z.number(),
            targetDate: z.string().optional(),
          }),
        )
        .optional(),

      familyMembers: z
        .array(
          z.object({
            name: z.string(),
            relationship: z.string(),
            group: z.string().optional(),
          }),
        )
        .optional(),
    })
    .optional(),
})

type ChatRequest = z.infer<typeof ChatRequestSchema>

type OpenAIChatMessage = {
  role: "system" | "user" | "assistant"
  content: string
}

function buildHelpActions(): AssistantAction[] {
  const docsUrl = process.env.NEXT_PUBLIC_DOCS_URL
  const forumUrl = process.env.NEXT_PUBLIC_FORUM_URL
  const supportUrl = process.env.NEXT_PUBLIC_SUPPORT_URL

  const actions: AssistantAction[] = [{ type: "navigate", label: "Open Help Center", href: "/help" }]

  if (typeof docsUrl === "string" && docsUrl.length > 0) {
    actions.push({ type: "external", label: "Documentation", href: docsUrl })
  }

  if (typeof forumUrl === "string" && forumUrl.length > 0) {
    actions.push({ type: "external", label: "Community Forum", href: forumUrl })
  }

  if (typeof supportUrl === "string" && supportUrl.length > 0) {
    actions.push({ type: "external", label: "Contact Support", href: supportUrl })
  }

  return actions
}

function shouldSuggestHelp(message: string) {
  const normalized = message.toLowerCase()
  return (
    normalized.includes("help") ||
    normalized.includes("support") ||
    normalized.includes("documentation") ||
    normalized.includes("docs") ||
    normalized.includes("forum") ||
    normalized.includes("contact")
  )
}

function snapshotToContext(snapshot: ChatRequest["snapshot"]): string {
  if (!snapshot) return "No snapshot provided."

  return JSON.stringify(
    {
      currency: snapshot.currency,
      accounts: snapshot.accounts?.slice(0, 20),
      recentTransactions: snapshot.recentTransactions?.slice(0, 25),
      categoryTotals: snapshot.categoryTotals?.slice(0, 12),
      recurringSummary: snapshot.recurringSummary,
      budgets: snapshot.budgets?.slice(0, 24),
      goals: snapshot.goals?.slice(0, 24),
      familyMembers: snapshot.familyMembers?.slice(0, 24),
    },
    null,
    2,
  )
}

async function callOpenAI(messages: OpenAIChatMessage[], model: string) {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    throw new ApiError("OPENAI_API_KEY is not configured", 500, "OPENAI_NOT_CONFIGURED")
  }

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.3,
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new ApiError("OpenAI request failed", 502, "OPENAI_REQUEST_FAILED", text)
  }

  const json = (await res.json()) as any
  const reply = json?.choices?.[0]?.message?.content
  if (typeof reply !== "string" || reply.trim().length === 0) {
    throw new ApiError("OpenAI returned an empty response", 502, "OPENAI_EMPTY_RESPONSE")
  }

  return reply.trim()
}

export const POST = createApiHandler(async (req: NextRequest) => {
  const user = await getUserFromRequest(req)
  if (!user) {
    throw new ApiError("Unauthorized", 401, "UNAUTHORIZED")
  }

  const body = await validateBody(ChatRequestSchema, req)

  const helpActions = shouldSuggestHelp(body.message) ? buildHelpActions() : undefined

  const system: OpenAIChatMessage = {
    role: "system",
    content:
      "You are TinTin Financial Assistant. Use the provided JSON snapshot as the source of truth for the user’s finances. " +
      "If the snapshot is missing data, ask clarifying questions. Do not invent account balances or transactions. " +
      "Keep responses concise, actionable, and point users to Help when asked.",
  }

  const context: OpenAIChatMessage = {
    role: "system",
    content: `User financial snapshot (JSON):\n${snapshotToContext(body.snapshot)}`,
  }

  const history: OpenAIChatMessage[] = (body.history ?? []).map((m) => ({ role: m.role, content: m.content }))

  const messages: OpenAIChatMessage[] = [system, context, ...history, { role: "user", content: body.message }]

  const model = process.env.OPENAI_MODEL || "gpt-4o-mini"

  if (!process.env.OPENAI_API_KEY) {
    const reply =
      "AI is not configured on this deployment yet (missing OPENAI_API_KEY).\n\n" +
      "I can still help you navigate TinTin: use Help Center for documentation, forum, and support."

    return NextResponse.json({ success: true as const, data: { reply, actions: buildHelpActions() } })
  }

  const reply = await callOpenAI(messages, model)

  return NextResponse.json({
    success: true as const,
    data: {
      reply,
      actions: helpActions,
    },
  })
})
