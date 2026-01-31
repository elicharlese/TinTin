import { NextRequest, NextResponse } from "next/server"

export async function GET(_request: NextRequest, context: { params: Promise<{ symbol: string }> }) {
  const { symbol: rawSymbol } = await context.params
  const symbol = rawSymbol?.toUpperCase() || "INDEX"

  // Simple mock price feed; replace with real provider when available.
  const basePrice = 100
  const jitter = Math.random() * 5
  const direction = Math.random() > 0.5 ? 1 : -1
  const price = Number((basePrice + direction * jitter).toFixed(2))
  const changePercent = Number(((direction * jitter) / basePrice * 100).toFixed(2))

  return NextResponse.json({
    success: true,
    data: {
      symbol,
      price,
      change: Number((price * (changePercent / 100)).toFixed(2)),
      changePercent,
      volume: Math.floor(5000 + Math.random() * 5000),
      lastUpdated: new Date().toISOString(),
    },
  })
}
