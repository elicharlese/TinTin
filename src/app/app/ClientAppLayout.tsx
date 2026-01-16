"use client"

import type React from "react"
import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import Sidebar from "@/components/sidebar"
import { SidebarProvider } from "@/hooks/use-sidebar-context"
import { Header } from "@/components/header"
import { useAuth } from "@/hooks/use-auth"
import { Toaster } from "@/components/ui/toaster"
import { BottomQuickNav } from "@/components/BottomQuickNav"

export default function ClientAppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { isAuthenticated, isLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/")
    }
  }, [isAuthenticated, isLoading, router])

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  // If not authenticated, don't render anything (will redirect)
  if (!isAuthenticated) {
    return null
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden bg-sidebar">
          <Header />
          <div className="flex-1 overflow-auto p-4 pb-24 md:p-6 md:pb-24">
            <div className="min-h-full rounded-3xl border border-border/60 bg-sidebar/40 backdrop-blur-xl">
              {children}
            </div>
          </div>
        </main>
      </div>
      <Toaster />
      <BottomQuickNav />
    </SidebarProvider>
  )
}

