import { NextRequest, NextResponse } from 'next/server'
import { 
  CreateAccountSchema,
  type SuccessResponse,
  type PaginatedResponse,
  type Account 
} from '@/lib/schemas'
import { createApiHandler, validateBody, ApiError } from '@/lib/api-utils'
import { getUserFromRequest } from '@/lib/auth-utils'
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase'

// GET /api/accounts - List all accounts
export const GET = createApiHandler(async (req: NextRequest) => {
  // Check if Supabase is configured
  if (!isSupabaseConfigured) {
    const response: SuccessResponse<Account[]> = {
      success: true,
      data: [],
      message: 'Demo mode - Supabase not configured'
    }
    return NextResponse.json(response)
  }

  const user = await getUserFromRequest(req)
  if (!user) {
    throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED')
  }

  const { data, error } = await supabaseAdmin()
    .from('accounts')
    .select('*')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .order('name')

  if (error) {
    throw new ApiError('Failed to fetch accounts', 500, 'DATABASE_ERROR', error)
  }

  const response: SuccessResponse<Account[]> = {
    success: true,
    data: data || [],
  }

  return NextResponse.json(response)
})

// POST /api/accounts - Create new account
export const POST = createApiHandler(async (req: NextRequest) => {
  // Check if Supabase is configured
  if (!isSupabaseConfigured) {
    const response: SuccessResponse<Account> = {
      success: true,
      data: {
        id: 'demo-account-1',
        name: 'Demo Account',
        type: 'checking',
        balance: 1000,
        color: '#3b82f6',
        is_active: true,
        user_id: 'demo-user',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      message: 'Demo mode - Account created (mock data)'
    }
    return NextResponse.json(response, { status: 201 })
  }

  const user = await getUserFromRequest(req)
  if (!user) {
    throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED')
  }

  const accountData = await validateBody(CreateAccountSchema, req)
  
  const { data, error } = await supabaseAdmin()
    .from('accounts')
    .insert({
      ...accountData,
      user_id: user.id,
    })
    .select()
    .single()

  if (error) {
    throw new ApiError('Failed to create account', 500, 'DATABASE_ERROR', error)
  }

  const response: SuccessResponse<Account> = {
    success: true,
    data,
    message: 'Account created successfully',
  }

  return NextResponse.json(response, { status: 201 })
})
