import { NextResponse } from "next/server"

export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      treasuryAddress: "CJcpbktyaTPnKTfCyhmh9Yk2hNsr6gLH5NkenavcbAf7",
      priceLamports: 25000000,
      planName: "Family Plan",
      priceUSD: 9.99,
      billingCycle: "monthly"
    }
  })
}
