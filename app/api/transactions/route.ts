import { NextRequest, NextResponse } from 'next/server'
import { 
  TransactionQuerySchema, 
  CreateTransactionSchema, 
  UpdateTransactionSchema,
  type SuccessResponse,
  type PaginatedResponse,
  type Transaction 
} from '@/lib/schemas'
import { createApiHandler, validateQuery, validateBody, ApiError } from '@/lib/api-utils'
import { getUserFromRequest } from '@/lib/auth-utils'
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase'

// GET /api/transactions - List transactions with filtering and pagination
export const GET = createApiHandler(async (req: NextRequest) => {
  // Check if Supabase is configured
  if (!isSupabaseConfigured) {
    const response: PaginatedResponse<Transaction> = {
      success: true,
      data: [],
      pagination: {
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
      },
      message: 'Demo mode - Supabase not configured'
    }
    return NextResponse.json(response)
  }

  const user = await getUserFromRequest(req)
  if (!user) {
    throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED')
  }

  const query = validateQuery(TransactionQuerySchema, req.nextUrl.searchParams)
  
  const page = query.page ?? 1
  const limit = query.limit ?? 20
  
  let supabaseQuery = supabaseAdmin()
    .from('transactions')
    .select('*, accounts(name), categories(name), tags(name)', { count: 'exact' })
    .eq('user_id', user.id)
    .order(query.sortBy, { ascending: query.sortOrder === 'asc' })
    .range((page - 1) * limit, page * limit - 1)

  // Apply filters
  if (query.search) {
    supabaseQuery = supabaseQuery.ilike('description', `%${query.search}%`)
  }
  if (query.accountId) {
    supabaseQuery = supabaseQuery.eq('account_id', query.accountId)
  }
  if (query.categoryId) {
    supabaseQuery = supabaseQuery.eq('category_id', query.categoryId)
  }
  if (query.startDate) {
    supabaseQuery = supabaseQuery.gte('date', query.startDate)
  }
  if (query.endDate) {
    supabaseQuery = supabaseQuery.lte('date', query.endDate)
  }
  if (query.isRecurring !== undefined) {
    supabaseQuery = supabaseQuery.eq('is_recurring', query.isRecurring)
  }
  if (query.isReviewed !== undefined) {
    supabaseQuery = supabaseQuery.eq('is_reviewed', query.isReviewed)
  }

  const { data, error, count } = await supabaseQuery

  if (error) {
    throw new ApiError('Failed to fetch transactions', 500, 'DATABASE_ERROR', error)
  }

  const totalPages = Math.ceil((count || 0) / limit)

  const response: PaginatedResponse<Transaction> = {
    success: true,
    data: data || [],
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages,
    },
  }

  return NextResponse.json(response)
})

// POST /api/transactions - Create new transaction
export const POST = createApiHandler(async (req: NextRequest) => {
  // Check if Supabase is configured
  if (!isSupabaseConfigured) {
    const response: SuccessResponse<Transaction> = {
      success: true,
      data: {
        id: 'demo-transaction-1',
        description: 'Demo Transaction',
        amount: 100,
        date: new Date().toISOString(),
        account_id: 'demo-account',
        category_id: 'demo-category',
        tags: null,
        notes: null,
        is_recurring: false,
        recurrence_type: 'none',
        recurrence_custom_days: null,
        recurrence_end_date: null,
        is_reviewed: false,
        user_id: 'demo-user',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      message: 'Demo mode - Transaction created (mock data)',
    }
    return NextResponse.json(response, { status: 201 })
  }

  const user = await getUserFromRequest(req)
  if (!user) {
    throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED')
  }

  const transactionData = await validateBody(CreateTransactionSchema, req)
  
  const { data, error } = await supabaseAdmin()
    .from('transactions')
    .insert({
      ...transactionData,
      user_id: user.id,
    })
    .select()
    .single()

  if (error) {
    throw new ApiError('Failed to create transaction', 500, 'DATABASE_ERROR', error)
  }

  const response: SuccessResponse<Transaction> = {
    success: true,
    data,
    message: 'Transaction created successfully',
  }

  return NextResponse.json(response, { status: 201 })
})
