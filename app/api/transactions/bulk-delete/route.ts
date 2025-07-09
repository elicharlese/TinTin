import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { type SuccessResponse } from '@/lib/schemas'
import { createApiHandler, validateBody, ApiError } from '@/lib/api-utils'
import { getUserFromRequest } from '@/lib/auth-utils'
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase'

const BulkDeleteSchema = z.object({
  transactionIds: z.array(z.string().uuid()).min(1),
})

// POST /api/transactions/bulk-delete - Delete multiple transactions
export const POST = createApiHandler(async (req: NextRequest) => {
  // Check if Supabase is configured
  if (!isSupabaseConfigured) {
    const response: SuccessResponse<{ deletedCount: number }> = {
      success: true,
      data: { deletedCount: 0 },
      message: 'Demo mode - Supabase not configured'
    }
    return NextResponse.json(response)
  }

  const user = await getUserFromRequest(req)
  if (!user) {
    throw new ApiError('Unauthorized', 401, 'UNAUTHORIZED')
  }

  const { transactionIds } = await validateBody(BulkDeleteSchema, req)

  const { error } = await supabaseAdmin()
    .from('transactions')
    .delete()
    .in('id', transactionIds)
    .eq('user_id', user.id)

  if (error) {
    throw new ApiError('Failed to delete transactions', 500, 'DATABASE_ERROR', error)
  }

  const response: SuccessResponse<{ deletedCount: number }> = {
    success: true,
    data: { deletedCount: transactionIds.length },
    message: `${transactionIds.length} transactions deleted successfully`,
  }

  return NextResponse.json(response)
})
