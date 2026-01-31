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
    const { walletAddress, message, signature } = await request.json()

    const normalizedWalletAddress = String(walletAddress ?? "").replace(/[\s\u200B-\u200D\uFEFF]/g, "")

    if (!normalizedWalletAddress || !message || !signature) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Verify the signature
    const publicKey = new PublicKey(normalizedWalletAddress)
    const messageBytes = new TextEncoder().encode(message)
    const signatureBytes = new Uint8Array(signature)

    const isValid = nacl.sign.detached.verify(
      messageBytes,
      signatureBytes,
      publicKey.toBytes()
    )

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      )
    }

    // Check for wallets that should automatically receive TinTin plan access
    const tinTinPlanWallets = [
      "CJcpbktyaTPnKTfCyhmh9Yk2hNsr6gLH5NkenavcbAf7",
      "CJcpbktyaTPnKTfCyhmh9Yk2hNsr6gLH5NkenavcbAf7i",
    ]
    const hasTinTinAccess = tinTinPlanWallets.includes(normalizedWalletAddress)

    if (!isSupabaseConfigured) {
      const now = new Date().toISOString()
      const existing = fallbackUsers.get(normalizedWalletAddress)
      if (existing) {
        existing.last_login = now
        fallbackUsers.set(normalizedWalletAddress, existing)
        return NextResponse.json(existing, { status: 200 })
      }

      const user: WalletUser = {
        id: crypto.randomUUID(),
        email: `${normalizedWalletAddress.slice(0, 8)}@tintin.app`,
        wallet_address: normalizedWalletAddress,
        name: `User ${normalizedWalletAddress.slice(0, 4)}...${normalizedWalletAddress.slice(-4)}`,
        plan: hasTinTinAccess ? "TinTin" : "Free",
        last_login: now,
        has_onboarded: false,
        profile_complete_percentage: 0,
      }
      fallbackUsers.set(normalizedWalletAddress, user)
      return NextResponse.json(user, { status: 200 })
    }

    // Check if user exists by wallet address
    let { data: existingUser, error: fetchError } = await supabaseAdmin()
      .from('users')
      .select('*')
      .eq('wallet_address', normalizedWalletAddress)
      .single()

    if (fetchError && fetchError.code !== 'PGRST116') { // PGRST116 is "not found"
      console.error("Error fetching user:", fetchError)
      return NextResponse.json(
        { error: "Database error" },
        { status: 500 }
      )
    }

    let user

    if (existingUser) {
      // Update last login and plan if eligible for TinTin access
      const updateData: any = { last_login: new Date().toISOString() }
      if (hasTinTinAccess && (existingUser as any).plan !== "TinTin") {
        updateData.plan = "TinTin"
      }

      const { data: updatedUser, error: updateError } = await (supabaseAdmin() as any)
        .from('users')
        .update(updateData)
        .eq('id', (existingUser as any).id)
        .select('*')
        .single()

      if (updateError) {
        console.error("Error updating user:", updateError)
        return NextResponse.json(
          { error: "Database error" },
          { status: 500 }
        )
      }

      user = updatedUser
    } else {
      // Create new user with wallet address
      const userId = crypto.randomUUID()
      const userEmail = `${normalizedWalletAddress.slice(0, 8)}@tintin.app`
      const userName = `User ${normalizedWalletAddress.slice(0, 4)}...${normalizedWalletAddress.slice(-4)}`

      const { data: newUser, error: createError } = await (supabaseAdmin() as any)
        .from('users')
        .insert({
          id: userId,
          email: userEmail,
          wallet_address: normalizedWalletAddress,
          name: userName,
          plan: hasTinTinAccess ? "TinTin" : "Free",
          last_login: new Date().toISOString(),
          has_onboarded: false,
          profile_complete_percentage: 0
        })
        .select('*')
        .single()

      if (createError) {
        console.error("Error creating user:", createError)
        return NextResponse.json(
          { error: "Failed to create user" },
          { status: 500 }
        )
      }

      user = newUser
    }

    return NextResponse.json(user, { status: 200 })
  } catch (error) {
    console.error("Wallet authentication error:", error)
    return NextResponse.json(
      { error: "Authentication failed" },
      { status: 500 }
    )
  }
}
