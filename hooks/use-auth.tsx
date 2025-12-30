"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { useWallet } from "@solana/wallet-adapter-react"
import { WalletConnectionError } from "@solana/wallet-adapter-base"
import { PublicKey } from "@solana/web3.js"
import { toast } from "@/components/ui/use-toast"

type User = {
  id: string
  name: string
  email: string
  plan: string
  walletAddress?: string
  createdAt?: string
}

type AuthContextType = {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  signup: (name: string, email: string, password: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const { publicKey, connected, disconnect: disconnectWallet, signMessage } = useWallet()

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
      
      setUser(userData)
      localStorage.setItem("tintin_user", JSON.stringify(userData))

      toast({
        title: "Authenticated",
        description: `Welcome ${userData.name || "back"}!`,
      })

      router.push("/app")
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
  }, [publicKey, signMessage, router])

  // Handle wallet connection for authentication
  useEffect(() => {
    const initAuth = async () => {
      // Check if user is logged in from localStorage
      const storedUser = localStorage.getItem("tintin_user")

      if (storedUser) {
        const userData = JSON.parse(storedUser)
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
  }, [connected, publicKey, authenticateWithWallet])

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
        isAuthenticated: !!user,
        login,
        logout,
        signup,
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

