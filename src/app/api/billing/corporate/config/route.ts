import { NextResponse } from "next/server"
import { PublicKey } from "@solana/web3.js"

const getTreasuryAddress = () => {
  const key = process.env.CORPORATE_TREASURY_WALLET || process.env.NEXT_PUBLIC_CORPORATE_TREASURY_WALLET
  if (!key) {
    // Fallback for development
    return "CJcpbktyaTPnKTfCyhmh9Yk2hNsr6gLH5NkenavcbAf7"
  }
  try {
    return new PublicKey(key).toBase58()
  } catch {
    return "CJcpbktyaTPnKTfCyhmh9Yk2hNsr6gLH5NkenavcbAf7"
  }
}

const getRequiredLamports = () => {
  const raw = process.env.CORPORATE_PRICE_LAMPORTS || process.env.NEXT_PUBLIC_CORPORATE_PRICE_LAMPORTS
  if (!raw) {
    // Fallback for development: $19.99 USD ≈ 0.00005 SOL (assuming 1 SOL = $400)
    return 50000000 // 0.00005 SOL in lamports
  }
  const parsed = Number(raw)
  if (!Number.isFinite(parsed) || parsed <= 0) return 50000000
  return Math.floor(parsed)
}

export async function GET() {
  const treasuryAddress = getTreasuryAddress()
  const priceLamports = getRequiredLamports()

  if (!treasuryAddress || !priceLamports) {
    return NextResponse.json(
      { success: false as const, error: "Corporate plan billing not configured" },
      { status: 500 },
    )
  }

  return NextResponse.json({
    success: true as const,
    data: {
      treasuryAddress,
      priceLamports,
      planName: "Corporate Plan",
      priceUSD: 19.99,
      billingCycle: "monthly"
    },
  })
}