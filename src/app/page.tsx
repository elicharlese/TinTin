"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import LandingPage from "@/components/landing/landing-page"
import { useAuth } from "@/hooks/use-auth"

export default function WelcomePage() {
  const router = useRouter()
  const { isLoading, isDemoMode, isAuthenticated, user } = useAuth()

  const shouldRedirect = !isLoading && (isAuthenticated || isDemoMode || Boolean(user))

  useEffect(() => {
    if (shouldRedirect) {
      router.replace("/dashboard")
    }
  }, [router, shouldRedirect])

  if (shouldRedirect) {
    return null
  }

  return <LandingPage />
}
