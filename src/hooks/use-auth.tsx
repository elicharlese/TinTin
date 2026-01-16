"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode, useRef } from "react"
import { useRouter } from "next/navigation"
import { useWallet } from "@solana/wallet-adapter-react"
import { WalletConnectionError } from "@solana/wallet-adapter-base"
import { PublicKey } from "@solana/web3.js"
import { toast } from "@/components/ui/use-toast"

const WALLET_AUTH_CACHE_KEY = "tintin_wallet_auth"
const WALLET_AUTH_TTL_MS = 1000 * 60 * 60 * 6

type User = {
  id: string
  name: string
  email: string
  plan: string
  phone?: string
  walletAddress?: string
  createdAt?: string
  avatar?: string
}

type AuthContextType = {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  walletConnected: boolean
  isDemoMode: boolean
  walletAuthHeaders: Record<string, string> | null
  ensureWalletAuth: () => Promise<void>
  getWalletAuthHeaders: () => Promise<Record<string, string>>
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  signup: (name: string, email: string, password: string) => Promise<void>
  updateUser: (updates: Partial<User>) => void
  enableDemoMode: () => void
  disableDemoMode: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [walletAuthHeaders, setWalletAuthHeaders] = useState<Record<string, string> | null>(null)
  const [isDemoMode, setIsDemoMode] = useState(false)
  const router = useRouter()
  const { publicKey, connected, disconnect: disconnectWallet, signMessage, wallet } = useWallet()
  const walletHeadersRef = useRef<Record<string, string> | null>(null)
  const messageCapabilityWarnedRef = useRef(false)

  const normalizeUserData = useCallback((incoming: any): User => {
    if (!incoming) return incoming
    const normalized = {
      ...(incoming as User),
      avatar: incoming?.avatar ?? incoming?.avatar_url ?? incoming?.avatarUrl ?? undefined,
      walletAddress: incoming?.walletAddress ?? incoming?.wallet_address ?? publicKey?.toBase58(),
    }
    return normalized
  }, [publicKey])

  const readCachedWalletAuth = useCallback(() => {
    if (typeof window === "undefined") return null
    try {
      const raw = sessionStorage.getItem(WALLET_AUTH_CACHE_KEY)
      if (!raw) return null
      const parsed = JSON.parse(raw) as {
        walletAddress: string
        expiresAt: number
        headers: Record<string, string>
      }
      if (!parsed.walletAddress || !parsed.expiresAt || !parsed.headers) return null
      if (Date.now() > parsed.expiresAt) return null
      return parsed
    } catch {
      return null
    }
  }, [])

  const writeCachedWalletAuth = useCallback((walletAddress: string, headers: Record<string, string>) => {
    if (typeof window === "undefined") return
    try {
      sessionStorage.setItem(
        WALLET_AUTH_CACHE_KEY,
        JSON.stringify({ walletAddress, headers, expiresAt: Date.now() + WALLET_AUTH_TTL_MS }),
      )
    } catch {
      // ignore
    }
  }, [])

  const clearCachedWalletAuth = useCallback(() => {
    if (typeof window === "undefined") return
    try {
      sessionStorage.removeItem(WALLET_AUTH_CACHE_KEY)
    } catch {
      // ignore
    }
  }, [])

  const toBase64 = useCallback((bytes: Uint8Array) => {
    let binary = ""
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte)
    })
    return btoa(binary)
  }, [])

  const enableDemoMode = useCallback(() => {
    setIsDemoMode(true)
    if (typeof window !== "undefined") {
      localStorage.setItem("tintin_demo_mode", "1")
    }
  }, [])

  const disableDemoMode = useCallback(() => {
    setIsDemoMode(false)
    if (typeof window !== "undefined") {
      localStorage.removeItem("tintin_demo_mode")
    }
  }, [])

  const textToBase64 = useCallback((text: string) => {
    return toBase64(new TextEncoder().encode(text))
  }, [toBase64])

  const ensureWalletAuth = useCallback(async () => {
    if (!publicKey || !signMessage) {
      if (isDemoMode) {
        const demoHeaders = {
          "x-wallet-address": "demo-wallet",
          "x-wallet-message-b64": textToBase64("TinTin Demo Mode"),
          "x-wallet-signature": textToBase64("demo-signature"),
        }
        setWalletAuthHeaders(demoHeaders)
        walletHeadersRef.current = demoHeaders
        return
      }
      throw new Error("Wallet not connected")
    }

    const cached = readCachedWalletAuth()
    if (cached && cached.walletAddress === publicKey.toBase58()) {
      setWalletAuthHeaders(cached.headers)
      walletHeadersRef.current = cached.headers
      return
    }

    const message = `TinTin API Authorization\nWallet: ${publicKey.toBase58()}\nTimestamp: ${new Date().toISOString()}`

    try {
      const signature = await signMessage(new TextEncoder().encode(message))
      const headers = {
        "x-wallet-address": publicKey.toBase58(),
        "x-wallet-message-b64": textToBase64(message),
        "x-wallet-signature": toBase64(signature),
      }
      setWalletAuthHeaders(headers)
      walletHeadersRef.current = headers
      writeCachedWalletAuth(publicKey.toBase58(), headers)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      const normalized = message.toLowerCase()
      const wasRejected = normalized.includes("reject") || normalized.includes("denied")
      const capabilityMissing =
        normalized.includes("does not support") || normalized.includes("not support") || normalized.includes("unsupported")
      const logMethod = wasRejected || capabilityMissing ? console.warn : console.error
      logMethod("Wallet signMessage failed", error)
      clearCachedWalletAuth()
      walletHeadersRef.current = null
      setWalletAuthHeaders(null)

      if (capabilityMissing) {
        if (!messageCapabilityWarnedRef.current) {
          messageCapabilityWarnedRef.current = true
          toast({
            variant: "destructive",
            title: `${wallet?.adapter?.name ?? "This wallet"} can’t sign messages`,
            description: "Connect a wallet that supports message signing (e.g. Phantom or Solflare) to continue.",
          })
        }
        return
      }

      toast({
        variant: wasRejected ? "default" : "destructive",
        title: wasRejected ? "Signature cancelled" : "Wallet authorization failed",
        description: wasRejected
          ? "You dismissed the signature request. Try again when ready."
          : "We couldn’t verify your wallet signature. Please reconnect and try again.",
      })

      if (!wasRejected) {
        throw error
      }
    }
  }, [
    clearCachedWalletAuth,
    isDemoMode,
    publicKey,
    readCachedWalletAuth,
    signMessage,
    textToBase64,
    toBase64,
    wallet?.adapter?.name,
    writeCachedWalletAuth,
  ])

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev
      const next = { ...prev, ...updates }
      localStorage.setItem("tintin_user", JSON.stringify(next))
      return next
    })
  }, [])

  useEffect(() => {
    walletHeadersRef.current = walletAuthHeaders
  }, [walletAuthHeaders])

  useEffect(() => {
    messageCapabilityWarnedRef.current = false
  }, [wallet?.adapter?.name])

  const getWalletAuthHeaders = useCallback(async () => {
    if (walletHeadersRef.current) {
      return walletHeadersRef.current
    }
    await ensureWalletAuth()
    if (!walletHeadersRef.current) {
      throw new Error("Wallet authorization required")
    }
    return walletHeadersRef.current
  }, [ensureWalletAuth])

  // Authenticate user with connected wallet
  const authenticateWithWallet = useCallback(async () => {
    if (!publicKey || !signMessage) {
      toast({
        variant: "destructive",
        title: "Wallet not connected",
        description: "Please connect your wallet to continue",
      })
      return
    }

    try {
      setIsLoading(true)

      // Create message to sign
      const message = `Sign this message to authenticate with TinTin.\n\nWallet: ${publicKey.toBase58()}\nTimestamp: ${new Date().toISOString()}`
      const encodedMessage = new TextEncoder().encode(message)
      
      // Sign message with wallet
      const signature = await signMessage(encodedMessage)

      setWalletAuthHeaders({
        "x-wallet-address": publicKey.toBase58(),
        "x-wallet-message-b64": textToBase64(message),
        "x-wallet-signature": toBase64(signature),
      })
      writeCachedWalletAuth(publicKey.toBase58(), {
        "x-wallet-address": publicKey.toBase58(),
        "x-wallet-message-b64": textToBase64(message),
        "x-wallet-signature": toBase64(signature),
      })

      // Call API to verify signature and create/get user session
      const response = await fetch("/api/auth/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress: publicKey.toBase58(),
          message,
          signature: Array.from(signature),
        }),
      })

      if (!response.ok) {
        throw new Error("Authentication failed")
      }

      const userData = await response.json()
      const normalizedUser = normalizeUserData(userData)
      
      setUser(normalizedUser)
      localStorage.setItem("tintin_user", JSON.stringify(normalizedUser))

      toast({
        title: "Authenticated",
        description: `Welcome ${userData.name || "back"}!`,
      })
    } catch (error) {
      const isWalletConnectionError = error instanceof WalletConnectionError
      const message = isWalletConnectionError ? error.message : error instanceof Error ? error.message : String(error)
      const isUserRejected = message.toLowerCase().includes("rejected")
      const logMethod = isUserRejected ? console.warn : console.error
      logMethod("Wallet authentication error:", error)
      if (isUserRejected) {
        toast({
          variant: "default",
          title: "Wallet connection cancelled",
          description: "You can try connecting again whenever you're ready.",
        })
      } else {
        toast({
          variant: "destructive",
          title: "Authentication failed",
          description: "Failed to authenticate with wallet. Please try again.",
        })
      }
    } finally {
      setIsLoading(false)
    }
  }, [normalizeUserData, publicKey, signMessage, textToBase64, toBase64, writeCachedWalletAuth])

  // Handle wallet connection for authentication
  useEffect(() => {
    const initAuth = async () => {
      // Check if user is logged in from localStorage
      const storedUser = localStorage.getItem("tintin_user")
      const storedDemo = localStorage.getItem("tintin_demo_mode")
      if (storedDemo === "1") {
        setIsDemoMode(true)
      }

      const cached = readCachedWalletAuth()
      if (cached) {
        setWalletAuthHeaders(cached.headers)
      }

      if (storedUser) {
        const userData = normalizeUserData(JSON.parse(storedUser))
        setUser(userData)

        // If wallet is connected and matches stored user, keep session
        if (connected && publicKey && userData.walletAddress !== publicKey.toBase58()) {
          // Wallet changed, need to re-authenticate
          console.log("Wallet address changed, re-authenticating...")
          await authenticateWithWallet()
        }
      } else if (connected && publicKey) {
        // Wallet connected but no user session, authenticate
        await authenticateWithWallet()
      }

      setIsLoading(false)
    }

    initAuth()
  }, [authenticateWithWallet, connected, normalizeUserData, publicKey, readCachedWalletAuth])

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Mock user data
      const userData = {
        id: "1",
        name: "Elias Estrada",
        email,
        plan: "Free Plan",
      }

      setUser(userData)
      localStorage.setItem("tintin_user", JSON.stringify(userData))

      // Redirect to the app
      router.push("/app")
    } finally {
      setIsLoading(false)
    }
  }

  const signup = async (name: string, email: string, password: string) => {
    setIsLoading(true)
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Mock user data
      const userData = {
        id: "1",
        name,
        email,
        plan: "Free Plan",
      }

      setUser(userData)
      localStorage.setItem("tintin_user", JSON.stringify(userData))

      // Redirect to the app
      router.push("/app")
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    try {
      // Call API to invalidate session
      await fetch("/api/auth/logout", { method: "POST" })
    } catch (error) {
      console.error("Logout error:", error)
    }

    setUser(null)
    setWalletAuthHeaders(null)
    clearCachedWalletAuth()
    localStorage.removeItem("tintin_user")

    // Disconnect wallet
    if (connected) {
      await disconnectWallet()
    }

    toast({
      title: "Logged out",
      description: "You have been logged out successfully",
    })

    // Redirect to welcome page
    router.push("/")
  }


  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: connected,
        walletConnected: connected,
        walletAuthHeaders,
        isDemoMode,
        ensureWalletAuth,
        getWalletAuthHeaders,
        login,
        logout,
        signup,
        updateUser,
        enableDemoMode,
        disableDemoMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

