import { NextRequest, NextResponse } from "next/server"
import { PublicKey } from "@solana/web3.js"
import nacl from "tweetnacl"

// In production, this would connect to your database
// For now, we'll use a simple in-memory store (this resets on server restart)
const userSessions = new Map<string, any>()

export async function POST(request: NextRequest) {
  try {
    const { walletAddress, message, signature } = await request.json()

    if (!walletAddress || !message || !signature) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Verify the signature
    const publicKey = new PublicKey(walletAddress)
    const messageBytes = new TextEncoder().encode(message)
    const signatureBytes = new Uint8Array(signature)

    const isValid = nacl.sign.detached.verify(
      messageBytes,
      signatureBytes,
      publicKey.toBytes()
    )

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      )
    }

    // Check if user exists, otherwise create new user
    let user = userSessions.get(walletAddress)

    if (!user) {
      // Create new user
      user = {
        id: crypto.randomUUID(),
        name: `User ${walletAddress.slice(0, 4)}...${walletAddress.slice(-4)}`,
        email: `${walletAddress.slice(0, 8)}@tintin.app`,
        plan: "Free Plan",
        walletAddress,
        createdAt: new Date().toISOString(),
      }
      userSessions.set(walletAddress, user)
    }

    // Update last login
    user.lastLogin = new Date().toISOString()

    return NextResponse.json(user, { status: 200 })
  } catch (error) {
    console.error("Wallet authentication error:", error)
    return NextResponse.json(
      { error: "Authentication failed" },
      { status: 500 }
    )
  }
}
