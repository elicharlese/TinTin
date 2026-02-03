import { NextRequest, NextResponse } from 'next/server'
import {
  UpdateBudgetSchema,
  type SuccessResponse,
  type Budget
} from '@/lib/schemas'
import { createApiHandler, validateBody, ApiError } from '@/lib/api-utils'
import { getUserFromRequest } from '@/lib/auth-utils'
import { supabaseAdmin } from '@/lib/supabase'

interface RouteParams {
  params: { id: string }
}

// GET /api/budgets/[id] - Get specific budget
export const GET = createApiHandler(async (req: NextRequest, { params }: RouteParams) => {
  const user = await getUserFromRequest(req)
  if (!user) {
    throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED')
  }

  const { data, error } = await supabaseAdmin()
    .from('budgets')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      throw new ApiError('Budget not found', 404, 'NOT_FOUND')
    }
    throw new ApiError('Failed to fetch budget', 500, 'DATABASE_ERROR', error)
  }

  const response: SuccessResponse<Budget> = {
    success: true,
    data,
  }

  return NextResponse.json(response)
})

// PUT /api/budgets/[id] - Update budget
export const PUT = createApiHandler(async (req: NextRequest, { params }: RouteParams) => {
  const user = await getUserFromRequest(req)
  if (!user) {
    throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED')
  }

  const updateData = await validateBody(UpdateBudgetSchema, req)

  const { data, error } = await (supabaseAdmin() as any)
    .from('budgets')
    .update(updateData)
    .eq('id', params.id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      throw new ApiError('Budget not found', 404, 'NOT_FOUND')
    }
    throw new ApiError('Failed to update budget', 500, 'DATABASE_ERROR', error)
  }

  const response: SuccessResponse<Budget> = {
    success: true,
    data,
    message: 'Budget updated successfully',
  }

  return NextResponse.json(response)
})

// DELETE /api/budgets/[id] - Delete budget
export const DELETE = createApiHandler(async (req: NextRequest, { params }: RouteParams) => {
  const user = await getUserFromRequest(req)
  if (!user) {
    throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED')
  }

  const { error } = await supabaseAdmin()
    .from('budgets')
    .delete()
    .eq('id', params.id)
    .eq('user_id', user.id)

  if (error) {
    throw new ApiError('Failed to delete budget', 500, 'DATABASE_ERROR', error)
  }

  const response: SuccessResponse<null> = {
    success: true,
    data: null,
    message: 'Budget deleted successfully',
  }

  return NextResponse.json(response)
})