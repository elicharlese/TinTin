import { NextResponse } from "next/server"

export async function GET() {
  const connected = false
  const needsEnv = !process.env.MINT_CLIENT_ID || !process.env.MINT_REDIRECT_URI

  if (needsEnv) {
    return NextResponse.json({ connected: false, message: "MINT_CLIENT_ID and MINT_REDIRECT_URI are required" })
  }

  // TODO: read from persisted tokens once implemented
  return NextResponse.json({ connected, message: connected ? "Connected" : "Not Connected" })
}
