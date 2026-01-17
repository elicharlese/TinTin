import { NextResponse } from "next/server"
import { PublicKey } from "@solana/web3.js"

const getTreasuryAddress = () => {
  const key = process.env.CORPORATE_TREASURY_WALLET || process.env.NEXT_PUBLIC_CORPORATE_TREASURY_WALLET
  if (!key) return null
  try {
    return new PublicKey(key).toBase58()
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