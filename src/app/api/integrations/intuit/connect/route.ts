import { NextResponse } from "next/server"

const INTUIT_BASE_AUTH_URL = "https://appcenter.intuit.com/connect/oauth2"

export async function POST() {
  const clientId = process.env.INTUIT_CLIENT_ID
  const redirectUri = process.env.INTUIT_REDIRECT_URI
  const scopes = process.env.INTUIT_SCOPES || "com.intuit.quickbooks.accounting"
  const state = "intuit-oauth" // TODO: generate per-request and persist to session

  if (!clientId || !redirectUri) {
    return NextResponse.json(
      { error: "INTUIT_CLIENT_ID and INTUIT_REDIRECT_URI are required" },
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

  const authorizeUrl = `${INTUIT_BASE_AUTH_URL}?${params.toString()}`

  return NextResponse.json({ success: true, authorizeUrl })
}
