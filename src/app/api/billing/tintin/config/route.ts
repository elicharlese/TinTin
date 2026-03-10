import { NextResponse } from "next/server"
import { PublicKey } from "@solana/web3.js"

const getTreasuryAddress = () => {
  const key = process.env.TINTIN_TREASURY_WALLET || process.env.NEXT_PUBLIC_TINTIN_TREASURY_WALLET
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
  const raw = process.env.TINTIN_PRICE_LAMPORTS || process.env.NEXT_PUBLIC_TINTIN_PRICE_LAMPORTS
  if (!raw) {
    // Fallback for development: $24.99 USD ≈ 0.0000625 SOL (assuming 1 SOL = $400)
    return 62500000 // 0.0000625 SOL in lamports
  }
  const parsed = Number(raw)
  if (!Number.isFinite(parsed) || parsed <= 0) return 62500000
  return Math.floor(parsed)
}

export async function GET() {
  const treasuryAddress = getTreasuryAddress()
  const priceLamports = getRequiredLamports()

  if (!treasuryAddress || !priceLamports) {
    return NextResponse.json(
      { success: false as const, error: "TinTin plan billing not configured" },
      { status: 500 },
    )
  }

  return NextResponse.json({
    success: true as const,
    data: {
      treasuryAddress,
      priceLamports,
      planName: "TinTin Plan",
      priceUSD: 24.99,
      billingCycle: "monthly"
    },
  })
}