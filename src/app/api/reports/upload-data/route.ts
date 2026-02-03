import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function POST() {
  return NextResponse.json(
    {
      success: false,
      error: { message: 'Reports upload-data endpoint not implemented yet' },
    },
    { status: 501 }
  )
}
