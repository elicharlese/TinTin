"use client"

import type React from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "./ui/button"
import { LoadingSpinner } from "./ui/loading-spinner"
import { useWalletModal } from "@solana/wallet-adapter-react-ui"
import { Crown, Zap } from "lucide-react"

export function ProRequired({
  children,
  feature = "this feature",
}: {
  children: React.ReactNode
  feature?: string
}) {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const { setVisible } = useWalletModal()

  // If still loading auth state, show loading spinner
  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const normalizedPlan = user?.plan?.toLowerCase() ?? ""
  const hasPremiumAccess =
    normalizedPlan.includes("pro") ||
    normalizedPlan.includes("tintin") ||
    normalizedPlan.includes("corporate")

  // If user already has Pro/TinTin access, show the protected content
  if (hasPremiumAccess) {
    return <>{children}</>
  }

  // Otherwise, show the Pro upgrade prompt
  return (
    <div className="flex h-screen flex-col items-center justify-center bg-background p-4 text-center">
      <div className="w-full max-w-md space-y-8">
        <div className="flex justify-center">
          <div className="rounded-full bg-primary/10 p-3">
            <Crown className="h-8 w-8 text-primary" />
          </div>
        </div>

        <div>
          <h2 className="text-3xl font-bold tracking-tight">Pro Feature</h2>
          <p className="mt-2 text-muted-foreground">
            Upgrade to Pro to access {feature} and unlock all corporate features.
          </p>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border bg-card p-4 text-left">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="h-4 w-4 text-primary" />
              <span className="font-semibold">Pro Features Include:</span>
            </div>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>• Funding & Investment Tracking</li>
              <li>• Proposal Management</li>
              <li>• Pitch Deck Creation</li>
              <li>• Pipeline Analytics</li>
              <li>• IPO Monitoring</li>
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <Button
              className="w-full"
              onClick={() => {
                router.push("/dashboard")
                setVisible(true)
              }}
            >
              Upgrade to Pro - $9.99/month
            </Button>

            <Button variant="outline" className="w-full" onClick={() => router.push("/dashboard")}>
              Return to Dashboard
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProRequired