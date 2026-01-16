"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import Sidebar from "@/components/sidebar"
import { SidebarProvider } from "@/hooks/use-sidebar-context"
import { Header } from "@/components/header"
import { useAuth } from "@/hooks/use-auth"
import WalletRequiredModal from "@/components/wallet-required-modal"
import { BottomQuickNav } from "@/components/BottomQuickNav"

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { walletConnected, isLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [showModal, setShowModal] = useState(false)
  const [hasDismissed, setHasDismissed] = useState(false)

  // Don't show modal on the welcome page
  const shouldShowModal = pathname !== "/"

  useEffect(() => {
    if (!isLoading && !walletConnected && shouldShowModal && !hasDismissed) {
      setShowModal(true)
    } else {
      setShowModal(false)
    }
  }, [walletConnected, isLoading, shouldShowModal, hasDismissed])

  useEffect(() => {
    if (walletConnected) {
      setHasDismissed(false)
    }
  }, [walletConnected])

  const handleModalChange = (open: boolean) => {
    setShowModal(open)
    if (!open) {
      setHasDismissed(true)
    }
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen overflow-hidden bg-background">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden">
          <Header />
          <div className="flex-1 overflow-auto pb-24">
            <div className="h-full w-full bg-sidebar">
              {children}
            </div>
          </div>
        </main>
      </div>
      <WalletRequiredModal open={showModal} onOpenChange={handleModalChange} />
      <BottomQuickNav />
    </SidebarProvider>
  )
}

