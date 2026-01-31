import { NextResponse } from "next/server"

export async function GET() {
  const needsEnv = !process.env.INTUIT_CLIENT_ID || !process.env.INTUIT_REDIRECT_URI
  if (needsEnv) {
    return NextResponse.json({ connected: false, message: "INTUIT_CLIENT_ID and INTUIT_REDIRECT_URI are required" })
  }
  // TODO: check stored tokens
  return NextResponse.json({ connected: false, message: "Not Connected" })
}
