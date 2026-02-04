import { NextRequest, NextResponse } from "next/server"
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('avatar') as File
    const walletAddress = formData.get('walletAddress') as string || 
                        request.headers.get('x-wallet-address') as string

    if (!file || !walletAddress) {
      return NextResponse.json(
        { error: "Missing file or wallet address" },
        { status: 400 }
      )
    }

    // For now, return a mock response since we don't have file storage configured
    // In production, you'd upload to a service like Supabase Storage, S3, etc.
    const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${walletAddress}`

    if (isSupabaseConfigured) {
      const { error } = await supabaseAdmin()
        .from('users')
        .update({ avatar: avatarUrl } as unknown as any)
        .eq('wallet_address', walletAddress)

      if (error) {
        console.error('Avatar update error:', error)
        return NextResponse.json(
          { error: "Failed to update avatar" },
          { status: 500 }
        )
      }
    }

    return NextResponse.json({
      success: true,
      avatarUrl
    })
  } catch (error) {
    console.error('Avatar upload error:', error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
