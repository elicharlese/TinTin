import { NextRequest, NextResponse } from "next/server"
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const walletAddress = searchParams.get('walletAddress') || 
                         request.headers.get('x-wallet-address')

    if (!walletAddress) {
      return NextResponse.json(
        { error: "Missing wallet address" },
        { status: 400 }
      )
    }

    if (isSupabaseConfigured) {
      const { data, error } = await supabaseAdmin()
        .from('users')
        .select('*')
        .eq('wallet_address', walletAddress)
        .single()

      if (error && error.code !== 'PGRST116') {
        console.error('Database error:', error)
        return NextResponse.json(
          { error: "Failed to fetch user data" },
          { status: 500 }
        )
      }

      if (!data) {
        return NextResponse.json(
          { error: "User not found" },
          { status: 404 }
        )
      }

      return NextResponse.json({ user: data })
    } else {
      return NextResponse.json(
        { error: "Database not configured" },
        { status: 503 }
      )
    }
  } catch (error) {
    console.error('User data error:', error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const walletAddress = request.headers.get('x-wallet-address')
    
    if (!walletAddress) {
      return NextResponse.json(
        { error: "Missing wallet address" },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { dataType, data } = body

    if (!dataType || !data) {
      return NextResponse.json(
        { error: "Missing data type or data" },
        { status: 400 }
      )
    }

    if (isSupabaseConfigured) {
      const updateData: Record<string, any> = {}
      updateData[dataType] = data

      const { error } = await supabaseAdmin()
        .from('users')
        .update(updateData as unknown as any)
        .eq('wallet_address', walletAddress)

      if (error) {
        console.error('Database update error:', error)
        return NextResponse.json(
          { error: "Failed to update user data" },
          { status: 500 }
        )
      }

      return NextResponse.json({ success: true })
    } else {
      return NextResponse.json(
        { error: "Database not configured" },
        { status: 503 }
      )
    }
  } catch (error) {
    console.error('User data update error:', error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
