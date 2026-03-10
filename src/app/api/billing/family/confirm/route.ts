import { NextRequest, NextResponse } from "next/server"
import { Connection, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js"
import { isSupabaseConfigured, supabase as getSupabaseClient } from "@/lib/supabase"

const SOLANA_RPC_URL = process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com"

const getTreasuryAddress = () => {
  const key = process.env.FAMILY_TREASURY_WALLET || process.env.NEXT_PUBLIC_FAMILY_TREASURY_WALLET
  if (!key) {
    // Fallback for development
    return new PublicKey("CJcpbktyaTPnKTfCyhmh9Yk2hNsr6gLH5NkenavcbAf7")
  }
  try {
    return new PublicKey(key)
  } catch {
    return new PublicKey("CJcpbktyaTPnKTfCyhmh9Yk2hNsr6gLH5NkenavcbAf7")
  }
}

const getRequiredLamports = () => {
  const raw = process.env.FAMILY_PRICE_LAMPORTS || process.env.NEXT_PUBLIC_FAMILY_PRICE_LAMPORTS
  if (!raw) {
    // Fallback for development: $9.99 USD ≈ 0.000025 SOL
    return 25000000
  }
  const parsed = Number(raw)
  if (!Number.isFinite(parsed) || parsed <= 0) return 25000000
  return Math.floor(parsed)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { signature, userId } = body

    if (!signature || !userId) {
      return NextResponse.json(
        { success: false, error: "Missing signature or userId" },
        { status: 400 }
      )
    }

    const treasuryAddress = getTreasuryAddress()
    const requiredLamports = getRequiredLamports()

    if (!treasuryAddress || !requiredLamports) {
      return NextResponse.json(
        { success: false, error: "Billing configuration missing" },
        { status: 500 }
      )
    }

    // Verify the transaction on Solana
    const connection = new Connection(SOLANA_RPC_URL)
    const transaction = await connection.getTransaction(signature, {
      commitment: 'confirmed',
      maxSupportedTransactionVersion: 0
    })

    if (!transaction) {
      return NextResponse.json(
        { success: false, error: "Transaction not found" },
        { status: 400 }
      )
    }

    // Check if the transaction was sent to the treasury
    const accountKeys = transaction.transaction.message.getAccountKeys()
    const treasuryIndex = accountKeys.staticAccountKeys.findIndex(key =>
      key.equals(treasuryAddress)
    )

    if (treasuryIndex === -1) {
      return NextResponse.json(
        { success: false, error: "Transaction not sent to treasury" },
        { status: 400 }
      )
    }

    // Check the amount transferred
    const preBalances = transaction.meta?.preBalances || []
    const postBalances = transaction.meta?.postBalances || []
    const treasuryPreBalance = preBalances[treasuryIndex] || 0
    const treasuryPostBalance = postBalances[treasuryIndex] || 0
    const amountReceived = treasuryPostBalance - treasuryPreBalance

    if (amountReceived < requiredLamports) {
      return NextResponse.json(
        {
          success: false,
          error: `Insufficient payment. Required: ${requiredLamports} lamports, Received: ${amountReceived} lamports`
        },
        { status: 400 }
      )
    }

    // Update user plan in database
    if (isSupabaseConfigured) {
      const supabase = getSupabaseClient()
      const { error } = await (supabase as any)
        .from('users')
        .update({
          plan: 'Family',
          plan_updated_at: new Date().toISOString(),
          subscription_status: 'active'
        })
        .eq('id', userId)

      if (error) {
        console.error('Error updating user plan:', error)
        return NextResponse.json(
          { success: false, error: "Failed to update user plan" },
          { status: 500 }
        )
      }
    }

    return NextResponse.json({
      success: true,
      message: "Family plan activated successfully",
      plan: "Family",
      amountPaid: amountReceived / LAMPORTS_PER_SOL
    })

  } catch (error) {
    console.error('Error confirming Family plan payment:', error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}