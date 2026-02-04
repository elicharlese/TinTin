import { NextRequest, NextResponse } from 'next/server'
import {
  CreateFamilyMemberSchema,
  UpdateFamilyMemberSchema,
  type SuccessResponse,
  type FamilyMember,
  type PaginatedResponse
} from '@/lib/schemas'
import { createApiHandler, validateQuery, validateBody, ApiError } from '@/lib/api-utils'
import { getUserFromRequest } from '@/lib/auth-utils'
import { supabaseAdmin } from '@/lib/supabase'
import { z } from 'zod'

const FamilyMemberQuerySchema = z.object({
  groupId: z.string().uuid().optional(),
  search: z.string().optional(),
  tag: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  sortBy: z.enum(['name', 'created_at', 'relationship']).default('created_at'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

// GET /api/family-members - List family members with filtering and pagination
export const GET = createApiHandler(async (req: NextRequest) => {
  const user = await getUserFromRequest(req)
  if (!user) {
    throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED')
  }

  const query = validateQuery(FamilyMemberQuerySchema, req.nextUrl.searchParams)

  const page = query.page || 1
  const limit = query.limit || 20

  let supabaseQuery = supabaseAdmin()
    .from('family_members')
    .select(`
      *,
      group:family_groups(*)
    `, { count: 'exact' })
    .eq('user_id', user.id)
    .order((query.sortBy as any), { ascending: query.sortOrder === 'asc' })
    .range((page - 1) * limit, page * limit - 1)

  // Apply filters
  if (query.groupId) {
    supabaseQuery = supabaseQuery.eq('group_id', query.groupId)
  }

  if (query.search) {
    supabaseQuery = supabaseQuery.ilike('name', `%${query.search}%`)
  }

  if (query.tag) {
    supabaseQuery = supabaseQuery.contains('tags', [query.tag])
  }

  const { data, error, count } = await supabaseQuery

  if (error) {
    throw new ApiError('Failed to fetch family members', 500, 'DATABASE_ERROR', error)
  }

  const totalPages = Math.ceil((count || 0) / limit)

  const response: PaginatedResponse<FamilyMember> = {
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

// POST /api/family-members - Create new family member
export const POST = createApiHandler(async (req: NextRequest) => {
  const user = await getUserFromRequest(req)
  if (!user) {
    throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED')
  }

  const memberData = await validateBody(CreateFamilyMemberSchema, req)

  // Check for duplicate names
  const { data: existingMember } = await supabaseAdmin()
    .from('family_members')
    .select('id')
    .eq('user_id', user.id)
    .eq('name', memberData.name)
    .single()

  if (existingMember) {
    throw new ApiError('A family member with this name already exists', 400, 'DUPLICATE_NAME')
  }

  const { dateOfBirth, ...rest } = memberData
  const payload = {
    ...rest,
    user_id: user.id,
    date_of_birth: dateOfBirth ? new Date(dateOfBirth).toISOString() : null,
  }

  const { data, error } = await supabaseAdmin()
    .from('family_members')
    // Cast to any because generated supabase types aren't available here
    .insert(payload as any)
    .select(`
      *,
      group:family_groups(*)
    `)
    .single()

  if (error) {
    throw new ApiError('Failed to create family member', 500, 'DATABASE_ERROR', error)
  }

  const response: SuccessResponse<FamilyMember> = {
    success: true,
    data,
    message: 'Family member created successfully',
  }

  return NextResponse.json(response, { status: 201 })
})