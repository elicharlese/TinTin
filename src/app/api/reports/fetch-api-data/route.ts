import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function POST() {
  return NextResponse.json(
    {
      success: false,
      error: { message: 'Reports fetch-api-data endpoint not implemented yet' },
    },
    { status: 501 }
  )
}
