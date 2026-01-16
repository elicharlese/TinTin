import { NextRequest } from "next/server"
import { PublicKey } from "@solana/web3.js"
import nacl from "tweetnacl"
import { ApiError } from "./api-utils"
import { supabaseAdmin, isSupabaseConfigured } from "./supabase"

export interface AuthUser {
  id: string
  email: string
  role?: string
}

export async function getUserFromRequest(req: NextRequest): Promise<AuthUser | null> {
  try {
    const authHeader = req.headers.get("authorization")

    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7)
      const {
        data: { user },
        error,
      } = await supabaseAdmin().auth.getUser(token)

      if (error || !user) {
        return null
      }

      return {
        id: user.id,
        email: user.email!,
        role: user.user_metadata?.role,
      }
    }

    const walletAddress = req.headers.get("x-wallet-address")
    const message = req.headers.get("x-wallet-message")
    const messageBase64 = req.headers.get("x-wallet-message-b64")
    const signatureBase64 = req.headers.get("x-wallet-signature")

    if (!walletAddress || !signatureBase64 || (!message && !messageBase64)) {
      return null
    }

    let signedMessage: string
    if (typeof message === "string" && message.length > 0) {
      signedMessage = message
    } else {
      try {
        signedMessage = new TextDecoder().decode(Uint8Array.from(Buffer.from(messageBase64 as string, "base64")))
      } catch {
        return null
      }
    }

    const publicKey = new PublicKey(walletAddress)
    const messageBytes = new TextEncoder().encode(signedMessage)

    let signatureBytes: Uint8Array
    try {
      signatureBytes = Uint8Array.from(Buffer.from(signatureBase64, "base64"))
    } catch {
      return null
    }

    const isValid = nacl.sign.detached.verify(messageBytes, signatureBytes, publicKey.toBytes())
    if (!isValid) {
      return null
    }

    const deriveWalletUser = (): AuthUser => ({
      id: walletAddress,
      email: `${walletAddress.slice(0, 8)}@tintin.app`,
    })

    if (!isSupabaseConfigured) {
      return deriveWalletUser()
    }

    const { data, error } = await supabaseAdmin()
      .from("users")
      .select("id, email, role")
      .eq("wallet_address", walletAddress)
      .single()

    if (error || !data) {
      return deriveWalletUser()
    }

    const row = data as unknown as {
      id: string
      email: string | null
      role: string | null
    }

    return {
      id: row.id,
      email: typeof row.email === "string" && row.email.length > 0 ? row.email : `${walletAddress.slice(0, 8)}@tintin.app`,
      role: typeof row.role === "string" && row.role.length > 0 ? row.role : undefined,
    }
  } catch (error) {
    console.error("Error getting user from request:", error)
    return null
  }
}

export function requireAuth(user: AuthUser | null): AuthUser {
  if (!user) {
    throw new ApiError('Authentication required', 401, 'UNAUTHORIZED')
  }
  return user
}

export function requireRole(user: AuthUser | null, requiredRole: string): AuthUser {
  const authenticatedUser = requireAuth(user)
  
  if (authenticatedUser.role !== requiredRole) {
    throw new ApiError('Insufficient permissions', 403, 'FORBIDDEN')
  }
  
  return authenticatedUser
}
