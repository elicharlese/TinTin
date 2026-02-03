import { NextRequest, NextResponse } from "next/server"

import {
  AutopayRuleQuerySchema,
  CreateAutopayRuleSchema,
  type AutopayRule,
  type PaginatedResponse,
  type SuccessResponse,
} from "@/lib/schemas"
import { createApiHandler, validateBody, validateQuery, ApiError } from "@/lib/api-utils"
import { getUserFromRequest } from "@/lib/auth-utils"
import { supabaseAdmin } from "@/lib/supabase"

const toAutopayRule = (row: any): AutopayRule => {
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? undefined,
    amount: typeof row.amount === "number" ? row.amount : Number(row.amount),
    accountId: row.account_id,
    categoryId: row.category_id,
    frequency: row.frequency,
    customDays: row.custom_days ?? undefined,
    nextDate: row.next_date,
    endDate: row.end_date ?? undefined,
    isActive: row.is_active,
    userId: row.user_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export const GET = createApiHandler(async (req: NextRequest) => {
  const user = await getUserFromRequest(req)
  if (!user) {
    const query = validateQuery(AutopayRuleQuerySchema, req.nextUrl.searchParams)
    const page = query.page ?? 1
    const limit = query.limit ?? 20

    const response: PaginatedResponse<AutopayRule> = {
      success: true,
      data: [],
      pagination: {
        page,
        limit,
        total: 0,
        totalPages: 0,
      },
    }

    return NextResponse.json(response)
  }

  const query = validateQuery(AutopayRuleQuerySchema, req.nextUrl.searchParams)
  const page = query.page ?? 1
  const limit = query.limit ?? 20

  let supabaseQuery = supabaseAdmin()
    .from("autopay_rules")
    .select("*", { count: "exact" })
    .eq("user_id", user.id)
    .order("next_date", { ascending: true })
    .range((page - 1) * limit, page * limit - 1)

  if (query.isActive !== undefined) {
    supabaseQuery = supabaseQuery.eq("is_active", query.isActive)
  }

  if (query.upcomingDays) {
    const start = new Date()
    const end = new Date()
    end.setDate(end.getDate() + query.upcomingDays)

    const startStr = start.toISOString().split("T")[0]
    const endStr = end.toISOString().split("T")[0]

    supabaseQuery = supabaseQuery.gte("next_date", startStr).lte("next_date", endStr)
  }

  const { data, error, count } = await supabaseQuery

  if (error) {
    throw new ApiError("Failed to fetch autopay rules", 500, "DATABASE_ERROR", error)
  }

  const totalPages = Math.ceil((count || 0) / limit)

  const response: PaginatedResponse<AutopayRule> = {
    success: true,
    data: (data || []).map(toAutopayRule),
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages,
    },
  }

  return NextResponse.json(response)
})

export const POST = createApiHandler(async (req: NextRequest) => {
  const user = await getUserFromRequest(req)
  if (!user) {
    throw new ApiError("Unauthorized", 401, "UNAUTHORIZED")
  }

  const autopayData = await validateBody(CreateAutopayRuleSchema, req)

  if (autopayData.frequency === "custom" && !autopayData.customDays) {
    throw new ApiError("customDays required for custom frequency", 400, "VALIDATION_ERROR")
  }

  const { data, error } = await (supabaseAdmin() as any)
    .from("autopay_rules")
    .insert({
      name: autopayData.name,
      description: autopayData.description ?? null,
      amount: autopayData.amount,
      account_id: autopayData.accountId,
      category_id: autopayData.categoryId,
      frequency: autopayData.frequency,
      custom_days: autopayData.customDays ?? null,
      next_date: autopayData.nextDate,
      end_date: autopayData.endDate ?? null,
      is_active: autopayData.isActive,
      user_id: user.id,
    })
    .select("*")
    .single()

  if (error) {
    throw new ApiError("Failed to create autopay rule", 500, "DATABASE_ERROR", error)
  }

  const response: SuccessResponse<AutopayRule> = {
    success: true,
    data: toAutopayRule(data),
    message: "Autopay rule created successfully",
  }

  return NextResponse.json(response, { status: 201 })
})
