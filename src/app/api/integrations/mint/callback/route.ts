import { NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"

const MINT_TOKEN_URL = process.env.MINT_TOKEN_URL || "https://mint.intuit.com/oauth2/v1/tokens/bearer"
const DEFAULT_USER_ID = process.env.MOCK_USER_ID || "demo-user"

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code")
  const state = req.nextUrl.searchParams.get("state")

  if (!code) {
    return NextResponse.json({ error: "Missing code" }, { status: 400 })
  }

  // TODO: validate state from session
  if (!state) {
    return NextResponse.json({ error: "Missing state" }, { status: 400 })
  }

  const clientId = process.env.MINT_CLIENT_ID
  const clientSecret = process.env.MINT_CLIENT_SECRET
  const redirectUri = process.env.MINT_REDIRECT_URI

  if (!clientId || !clientSecret || !redirectUri) {
    return NextResponse.json({ error: "Mint env vars missing" }, { status: 500 })
  }

  // TODO: call real token endpoint. For now, simulate token exchange.
  // const tokenRes = await fetch(MINT_TOKEN_URL, { ... })
  const access_token = "mint-access-token-stub"
  const refresh_token = "mint-refresh-token-stub"
  const expires_in = 3600

  const expires_at = new Date(Date.now() + expires_in * 1000).toISOString()
  const user_id = DEFAULT_USER_ID
  const scopes = process.env.MINT_SCOPES || "transactions budgets"

  const admin = supabaseAdmin() as any // cast: external_tokens not in generated types yet
  const { error: upsertError } = await admin.from("external_tokens").upsert({
    provider: "mint",
    user_id,
    access_token,
    refresh_token,
    expires_at,
    scopes,
    updated_at: new Date().toISOString(),
  })

  if (upsertError) {
    return NextResponse.json({ error: "Failed to persist tokens" }, { status: 500 })
  }

  return NextResponse.json({ success: true, message: "Mint connected" })
}
