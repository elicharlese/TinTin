import { NextResponse } from "next/server"
import { PublicKey } from "@solana/web3.js"

const getTreasuryAddress = () => {
  const key = process.env.TINTIN_TREASURY_WALLET || process.env.NEXT_PUBLIC_TINTIN_TREASURY_WALLET
  if (!key) return null
  try {
    return new PublicKey(key).toBase58()
  } catch {
    return null
  }
}

const getRequiredLamports = () => {
  const raw = process.env.TINTIN_PRICE_LAMPORTS || process.env.NEXT_PUBLIC_TINTIN_PRICE_LAMPORTS
  if (!raw) return null
  const parsed = Number(raw)
  if (!Number.isFinite(parsed) || parsed <= 0) return null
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