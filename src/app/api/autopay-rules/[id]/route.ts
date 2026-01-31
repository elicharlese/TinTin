import { NextRequest, NextResponse } from "next/server"

import {
  UpdateAutopayRuleSchema,
  type AutopayRule,
  type SuccessResponse,
} from "@/lib/schemas"
import { createApiHandler, validateBody, ApiError } from "@/lib/api-utils"
import { getUserFromRequest } from "@/lib/auth-utils"
import { supabaseAdmin } from "@/lib/supabase"

interface RouteParams {
  params: { id: string }
}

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

export const GET = createApiHandler(async (req: NextRequest, { params }: RouteParams) => {
  const user = await getUserFromRequest(req)
  if (!user) {
    throw new ApiError("Unauthorized", 401, "UNAUTHORIZED")
  }

  const { data, error } = await supabaseAdmin()
    .from("autopay_rules")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single()

  if (error) {
    if (error.code === "PGRST116") {
      throw new ApiError("Autopay rule not found", 404, "NOT_FOUND")
    }
    throw new ApiError("Failed to fetch autopay rule", 500, "DATABASE_ERROR", error)
  }

  const response: SuccessResponse<AutopayRule> = {
    success: true,
    data: toAutopayRule(data),
  }

  return NextResponse.json(response)
})

export const PUT = createApiHandler(async (req: NextRequest, { params }: RouteParams) => {
  const user = await getUserFromRequest(req)
  if (!user) {
    throw new ApiError("Unauthorized", 401, "UNAUTHORIZED")
  }

  const updateData = await validateBody(UpdateAutopayRuleSchema, req)

  if (updateData.frequency === "custom" && !updateData.customDays) {
    throw new ApiError("customDays required for custom frequency", 400, "VALIDATION_ERROR")
  }

  const patch: Record<string, unknown> = {}

  if (updateData.name !== undefined) patch.name = updateData.name
  if (updateData.description !== undefined) patch.description = updateData.description ?? null
  if (updateData.amount !== undefined) patch.amount = updateData.amount
  if (updateData.accountId !== undefined) patch.account_id = updateData.accountId
  if (updateData.categoryId !== undefined) patch.category_id = updateData.categoryId
  if (updateData.frequency !== undefined) patch.frequency = updateData.frequency
  if (updateData.customDays !== undefined) patch.custom_days = updateData.customDays ?? null
  if (updateData.nextDate !== undefined) patch.next_date = updateData.nextDate
  if (updateData.endDate !== undefined) patch.end_date = updateData.endDate ?? null
  if (updateData.isActive !== undefined) patch.is_active = updateData.isActive

  const { data, error } = await supabaseAdmin()
    .from("autopay_rules")
    .update(patch as any)
    .eq("id", params.id)
    .eq("user_id", user.id)
    .select("*")
    .single()

  if (error) {
    if (error.code === "PGRST116") {
      throw new ApiError("Autopay rule not found", 404, "NOT_FOUND")
    }
    throw new ApiError("Failed to update autopay rule", 500, "DATABASE_ERROR", error)
  }

  const response: SuccessResponse<AutopayRule> = {
    success: true,
    data: toAutopayRule(data),
    message: "Autopay rule updated successfully",
  }

  return NextResponse.json(response)
})

export const DELETE = createApiHandler(async (req: NextRequest, { params }: RouteParams) => {
  const user = await getUserFromRequest(req)
  if (!user) {
    throw new ApiError("Unauthorized", 401, "UNAUTHORIZED")
  }

  const { error } = await supabaseAdmin()
    .from("autopay_rules")
    .delete()
    .eq("id", params.id)
    .eq("user_id", user.id)

  if (error) {
    throw new ApiError("Failed to delete autopay rule", 500, "DATABASE_ERROR", error)
  }

  const response: SuccessResponse<null> = {
    success: true,
    data: null,
    message: "Autopay rule deleted successfully",
  }

  return NextResponse.json(response)
})
