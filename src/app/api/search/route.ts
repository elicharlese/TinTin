import { NextRequest, NextResponse } from "next/server"
import { createApiHandler, ApiError } from "@/lib/api-utils"
import { getUserFromRequest } from "@/lib/auth-utils"
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase"

type SearchResultType = "transaction" | "account" | "category" | "tag" | "budget" | "goal"

type SearchResult = {
  id: string
  type: SearchResultType
  title: string
  description: string
  amount?: number
  date?: string
  url: string
}

type SearchResponse = { success: true; data: SearchResult[] }

type WalletUser = { id: string; email: string | null }

export const GET = createApiHandler(async (req: NextRequest) => {
  let user = await getUserFromRequest(req)
  if (!user) {
    const walletAddress = req.headers.get("x-wallet-address")
    if (walletAddress && isSupabaseConfigured) {
      const { data: walletUser, error } = await supabaseAdmin()
        .from("users")
        .select("id, email")
        .eq("wallet_address", walletAddress)
        .single<WalletUser>()

      if (!error && walletUser?.id) {
        const typedUser = walletUser as WalletUser
        user = { id: typedUser.id, email: typedUser.email ?? "" }
      }
    }
  }

  if (!user) {
    throw new ApiError("Unauthorized", 401, "UNAUTHORIZED")
  }

  const q = req.nextUrl.searchParams.get("q")?.trim() ?? ""
  if (q.length < 2) {
    return NextResponse.json<SearchResponse>({ success: true, data: [] })
  }

  if (!isSupabaseConfigured) {
    return NextResponse.json<SearchResponse>({ success: true, data: [] })
  }

  const normalized = q.toLowerCase()
  const limit = Math.min(Number(req.nextUrl.searchParams.get("limit") ?? 20) || 20, 50)

  const results: SearchResult[] = []

  const like = `%${normalized}%`

  const [transactionsRes, accountsRes, categoriesRes, tagsRes, budgetsRes, goalsRes] = await Promise.all([
    supabaseAdmin()
      .from("transactions")
      .select("id, description, amount, date")
      .eq("user_id", user.id)
      .ilike("description", like)
      .order("date", { ascending: false })
      .limit(limit),
    supabaseAdmin().from("accounts").select("id, name, balance, type").eq("user_id", user.id).ilike("name", like).order("name").limit(limit),
    supabaseAdmin().from("categories").select("id, name").eq("user_id", user.id).ilike("name", like).order("name").limit(limit),
    supabaseAdmin().from("tags").select("id, name").eq("user_id", user.id).ilike("name", like).order("name").limit(limit),
    supabaseAdmin().from("budgets").select("id, name, amount, period").eq("user_id", user.id).ilike("name", like).order("name").limit(limit),
    supabaseAdmin().from("goals").select("id, name, target_amount, current_amount, target_date").eq("user_id", user.id).ilike("name", like).order("created_at", { ascending: false }).limit(limit),
  ])

  const anyError =
    transactionsRes.error || accountsRes.error || categoriesRes.error || tagsRes.error || budgetsRes.error || goalsRes.error

  if (anyError) {
    throw new ApiError("Failed to search", 500, "DATABASE_ERROR", anyError)
  }

  type TxRow = { id: string; description: string; amount: number; date?: string | null }
  ;((transactionsRes.data ?? []) as TxRow[]).forEach((row) => {
    results.push({
      id: row.id,
      type: "transaction",
      title: row.description || "Transaction",
      description: "Transaction",
      amount: row.amount,
      date: row.date ?? undefined,
      url: `/transactions?id=${row.id}`,
    })
  })

  type AccountRow = { id: string; name: string; balance?: number; type?: string }
  ;((accountsRes.data ?? []) as AccountRow[]).forEach((row) => {
    results.push({
      id: row.id,
      type: "account",
      title: row.name,
      description: `Account • ${row.type}`,
      amount: row.balance,
      url: `/accounts?id=${row.id}`,
    })
  })

  type CategoryRow = { id: string; name: string }
  ;((categoriesRes.data ?? []) as CategoryRow[]).forEach((row) => {
    results.push({
      id: row.id,
      type: "category",
      title: row.name,
      description: "Category",
      url: `/categories?category=${row.id}`,
    })
  })

  type TagRow = { id: string; name: string }
  ;((tagsRes.data ?? []) as TagRow[]).forEach((row) => {
    results.push({
      id: row.id,
      type: "tag",
      title: row.name,
      description: "Tag",
      url: `/transactions?tag=${row.id}`,
    })
  })

  type BudgetRow = { id: string; name: string; amount?: number; period?: string }
  ;((budgetsRes.data ?? []) as BudgetRow[]).forEach((row) => {
    results.push({
      id: row.id,
      type: "budget",
      title: row.name,
      description: `Budget • ${row.period}`,
      amount: row.amount,
      url: `/budget?id=${row.id}`,
    })
  })

  type GoalRow = { id: string; name: string; target_amount?: number; current_amount?: number; target_date?: string | null }
  ;((goalsRes.data ?? []) as GoalRow[]).forEach((row) => {
    results.push({
      id: row.id,
      type: "goal",
      title: row.name,
      description: `Goal • Target: $${Number(row.target_amount ?? 0).toFixed(2)} • Current: $${Number(row.current_amount ?? 0).toFixed(2)}`,
      amount: Number(row.current_amount ?? 0),
      date: row.target_date ?? undefined,
      url: `/goals?id=${row.id}`,
    })
  })

  const response: SearchResponse = {
    success: true,
    data: results.slice(0, limit),
  }

  return NextResponse.json<SearchResponse>(response)
})
