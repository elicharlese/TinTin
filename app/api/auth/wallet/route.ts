import { NextRequest, NextResponse } from "next/server"
import { PublicKey } from "@solana/web3.js"
import nacl from "tweetnacl"
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase"

type WalletUser = {
  id: string
  email: string
  wallet_address: string
  name: string
  plan: string
  last_login: string
  has_onboarded: boolean
  profile_complete_percentage: number
}

const fallbackUsers = new Map<string, WalletUser>()

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log("Wallet auth request received:", body)
    
    const { walletAddress, message, signature } = body

    const normalizedWalletAddress = String(walletAddress ?? "").replace(/[\s\u200B-\u200D\uFEFF]/g, "")

    if (!normalizedWalletAddress || !message || !signature) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Verify the wallet address format
    try {
      new PublicKey(normalizedWalletAddress)
    } catch {
      return NextResponse.json(
        { error: "Invalid wallet address format" },
        { status: 400 }
      )
    }

    // Verify the signature
    const messageBytes = new TextEncoder().encode(message)
    let signatureBytes: Uint8Array
    try {
      // Try parsing as JSON array first (legacy format)
      signatureBytes = new Uint8Array(JSON.parse(signature))
    } catch {
      // If parsing fails, assume it's already an array/array-like string
      try {
        const parsed = JSON.parse(`[${signature}]`)
        signatureBytes = new Uint8Array(parsed)
      } catch {
        // Fallback: treat as comma-separated numbers
        signatureBytes = new Uint8Array(signature.split(',').map(Number))
      }
    }
    const publicKeyBytes = new PublicKey(normalizedWalletAddress).toBytes()

    const isValidSignature = nacl.sign.detached.verify(
      messageBytes,
      signatureBytes,
      publicKeyBytes
    )

    if (!isValidSignature) {
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      )
    }

    let userData: WalletUser

    if (isSupabaseConfigured) {
      // Use Supabase if configured
      try {
        const { data: existingUser, error: fetchError } = await supabaseAdmin()
          .from('users')
          .select('*')
          .eq('wallet_address', normalizedWalletAddress)
          .single()

        if (fetchError && fetchError.code !== 'PGRST116') {
          console.error('Database error:', fetchError)
          return NextResponse.json(
            { error: "Database error occurred" },
            { status: 500 }
          )
        }

        if (existingUser) {
          // Update last login using raw SQL
          const { error: updateError } = await supabaseAdmin()
            .rpc('update_user_last_login', { 
              p_wallet_address: normalizedWalletAddress,
              p_last_login: new Date().toISOString()
            })

          if (updateError) {
            console.error('Update error:', updateError)
          }

          userData = existingUser
        } else {
          // Create new user
          const newUser: Partial<WalletUser> = {
            id: crypto.randomUUID(),
            email: `${normalizedWalletAddress}@wallet.local`,
            wallet_address: normalizedWalletAddress,
            name: `Wallet User ${normalizedWalletAddress.slice(0, 8)}...`,
            plan: "free",
            last_login: new Date().toISOString(),
            has_onboarded: false,
            profile_complete_percentage: 0
          }

          const { data: createdUser, error: createError } = await supabaseAdmin()
            .from('users')
            .insert(newUser as unknown as any)
            .select()
            .single()

          if (createError) {
            console.error('Create error:', createError)
            return NextResponse.json(
              { error: "Failed to create user" },
              { status: 500 }
            )
          }

          userData = createdUser
        }
      } catch (error) {
        console.error('Supabase error:', error)
        return NextResponse.json(
          { error: "Authentication service error" },
          { status: 500 }
        )
      }
    } else {
      // Use fallback in-memory storage
      if (fallbackUsers.has(normalizedWalletAddress)) {
        userData = fallbackUsers.get(normalizedWalletAddress)!
        userData.last_login = new Date().toISOString()
      } else {
        userData = {
          id: crypto.randomUUID(),
          email: `${normalizedWalletAddress}@wallet.local`,
          wallet_address: normalizedWalletAddress,
          name: `Wallet User ${normalizedWalletAddress.slice(0, 8)}...`,
          plan: "free",
          last_login: new Date().toISOString(),
          has_onboarded: false,
          profile_complete_percentage: 0
        }
        fallbackUsers.set(normalizedWalletAddress, userData)
      }
    }

    return NextResponse.json({
      user: userData,
      success: true
    })

  } catch (error) {
    console.error('Wallet auth error:', error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
