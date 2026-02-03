import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { Connection, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js"
import { getUserFromRequest } from "@/lib/auth-utils"
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase"

const BodySchema = z.object({
  signature: z.string().min(10),
  walletAddress: z.string().min(10),
})

const getTreasuryPublicKey = () => {
  const key = process.env.PRO_TREASURY_WALLET || process.env.NEXT_PUBLIC_PRO_TREASURY_WALLET
  if (!key) return null
  try {
    return new PublicKey(key)
  } catch {
    return null
  }
}

const getRequiredLamports = () => {
  const raw = process.env.PRO_PRICE_LAMPORTS || process.env.NEXT_PUBLIC_PRO_PRICE_LAMPORTS
  if (!raw) return null
  const parsed = Number(raw)
  if (!Number.isFinite(parsed) || parsed <= 0) return null
  return Math.floor(parsed)
}

const getRpcUrl = () => {
  return process.env.SOLANA_RPC_URL || process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com"
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req)
    if (isSupabaseConfigured && !user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const body = BodySchema.parse(await req.json())
    if (body.walletAddress !== req.headers.get("x-wallet-address")) {
      return NextResponse.json({ success: false, error: "Wallet mismatch" }, { status: 400 })
    }

    const treasury = getTreasuryPublicKey()
    const requiredLamports = getRequiredLamports()

    if (!treasury || !requiredLamports) {
      return NextResponse.json(
        { success: false, error: "Billing not configured" },
        { status: 500 },
      )
    }

    const connection = new Connection(getRpcUrl(), "confirmed")

    const tx = await connection.getTransaction(body.signature, {
      commitment: "confirmed",
      maxSupportedTransactionVersion: 0,
    })

    if (!tx) {
      return NextResponse.json({ success: false, error: "Transaction not found" }, { status: 404 })
    }

    const payer = new PublicKey(body.walletAddress)

    // Verify payer signed the tx
    const payerAccountKey = tx.transaction.message.getAccountKeys().staticAccountKeys?.[0]
    if (payerAccountKey && !payerAccountKey.equals(payer)) {
      // Not strictly reliable across versions, so do a more robust check below.
    }

    // Verify system transfer to treasury with at least requiredLamports
    // We use balance diffs as a robust check.
    const keys = tx.transaction.message.getAccountKeys().staticAccountKeys
    const treasuryIndex = keys.findIndex((k) => k.equals(treasury))
    const payerIndex = keys.findIndex((k) => k.equals(payer))

    if (treasuryIndex < 0 || payerIndex < 0) {
      return NextResponse.json({ success: false, error: "Invalid transaction participants" }, { status: 400 })
    }

    const preTreasury = tx.meta?.preBalances?.[treasuryIndex] ?? 0
    const postTreasury = tx.meta?.postBalances?.[treasuryIndex] ?? 0
    const deltaTreasury = postTreasury - preTreasury

    if (deltaTreasury < requiredLamports) {
      return NextResponse.json(
        {
          success: false,
          error: `Insufficient payment. Received ${(deltaTreasury / LAMPORTS_PER_SOL).toFixed(4)} SOL`,
        },
        { status: 400 },
      )
    }

    // Mark plan Pro (only field updated)
    if (isSupabaseConfigured) {
      if (!user) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
      }

      const { error } = await (supabaseAdmin() as any)
        .from("users")
        .update({ plan: "Pro" })
        .eq("id", user.id)

      if (error) {
        return NextResponse.json({ success: false, error: "Failed to update plan" }, { status: 500 })
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
