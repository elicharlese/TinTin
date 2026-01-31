import { NextResponse } from "next/server"

const MINT_BASE_AUTH_URL = "https://mint.intuit.com/oauth2/v1/authorize"

export async function POST() {
  const clientId = process.env.MINT_CLIENT_ID
  const redirectUri = process.env.MINT_REDIRECT_URI
  const scopes = process.env.MINT_SCOPES || "transactions budgets"
  const state = "mint-oauth" // TODO: generate and persist per session

  if (!clientId || !redirectUri) {
    return NextResponse.json(
      { error: "MINT_CLIENT_ID and MINT_REDIRECT_URI are required" },
      { status: 500 }
    )
  }

  const params = new URLSearchParams({
    client_id: clientId,
    scope: scopes,
    redirect_uri: redirectUri,
    response_type: "code",
    state,
  })

  const authorizeUrl = `${MINT_BASE_AUTH_URL}?${params.toString()}`

  return NextResponse.json({ success: true, authorizeUrl })
}
