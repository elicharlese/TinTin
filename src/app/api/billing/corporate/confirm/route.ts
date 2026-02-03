import { NextRequest, NextResponse } from "next/server"
import { Connection, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js"
import { isSupabaseConfigured, supabase as getSupabaseClient } from "@/lib/supabase"

const SOLANA_RPC_URL = process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com"

const getTreasuryAddress = () => {
  const key = process.env.CORPORATE_TREASURY_WALLET || process.env.NEXT_PUBLIC_CORPORATE_TREASURY_WALLET
  if (!key) return null
  try {
    return new PublicKey(key)
  } catch {
    return null
  }
}

const getRequiredLamports = () => {
  const raw = process.env.CORPORATE_PRICE_LAMPORTS || process.env.NEXT_PUBLIC_CORPORATE_PRICE_LAMPORTS
  if (!raw) return null
  const parsed = Number(raw)
  if (!Number.isFinite(parsed) || parsed <= 0) return null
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
          plan: 'Corporate',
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
      message: "Corporate plan activated successfully",
      plan: "Corporate",
      amountPaid: amountReceived / LAMPORTS_PER_SOL
    })

  } catch (error) {
    console.error('Error confirming Corporate plan payment:', error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}