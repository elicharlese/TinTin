import { NextRequest, NextResponse } from 'next/server'
import {
  CreateBudgetSchema,
  type SuccessResponse,
  type Budget
} from '@/lib/schemas'
import { createApiHandler, validateBody, ApiError } from '@/lib/api-utils'
import { getUserFromRequest } from '@/lib/auth-utils'
import { supabaseAdmin } from '@/lib/supabase'

// GET /api/budgets - List all budgets
export const GET = createApiHandler(async (req: NextRequest) => {
  const user = await getUserFromRequest(req)
  if (!user) {
    throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED')
  }

  const { data, error } = await supabaseAdmin()
    .from('budgets')
    .select('*')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .order('name')

  if (error) {
    throw new ApiError('Failed to fetch budgets', 500, 'DATABASE_ERROR', error)
  }

  const response: SuccessResponse<Budget[]> = {
    success: true,
    data: data || [],
  }

  return NextResponse.json(response)
})

// POST /api/budgets - Create new budget
export const POST = createApiHandler(async (req: NextRequest) => {
  const user = await getUserFromRequest(req)
  if (!user) {
    throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED')
  }

  const budgetData = await validateBody(CreateBudgetSchema, req)

  const { data, error } = await supabaseAdmin()
    .from('budgets')
    .insert({
      ...budgetData,
      user_id: user.id,
    })
    .select()
    .single()

  if (error) {
    throw new ApiError('Failed to create budget', 500, 'DATABASE_ERROR', error)
  }

  const response: SuccessResponse<Budget> = {
    success: true,
    data,
    message: 'Budget created successfully',
  }

  return NextResponse.json(response, { status: 201 })
})