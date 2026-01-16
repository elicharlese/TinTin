import type React from "react"
import type { Metadata } from "next"
import Sidebar from "@/components/sidebar"
import { SidebarProvider } from "@/hooks/use-sidebar-context"
import { Header } from "@/components/header"
import { Toaster } from "@/components/ui/toaster"
import { BottomQuickNav } from "@/components/BottomQuickNav"

export const metadata: Metadata = {
  title: "Advice - TinTin",
  description: "Financial advice and resources with TinTin",
}

export default function AdviceLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden bg-sidebar">
          <Header />
          <div className="flex-1 overflow-auto p-4 pb-24 md:p-6 md:pb-24">
            <div className="min-h-full rounded-3xl border border-border/60 bg-sidebar/40 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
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