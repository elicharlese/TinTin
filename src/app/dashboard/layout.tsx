import type React from "react"
import type { Metadata } from "next"
import Sidebar from "@/components/sidebar"
import { SidebarProvider } from "@/hooks/use-sidebar-context"
import { Header } from "@/components/header"
import { Toaster } from "@/components/ui/toaster"
import { BottomQuickNav } from "@/components/BottomQuickNav"

export const metadata: Metadata = {
  title: "TinTin",
  description: "Manage your finances with TinTin",
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 flex min-h-screen flex-col overflow-visible bg-sidebar">
          <Header />
          <div className="flex-1 overflow-visible p-6 pb-24 md:p-8 md:pb-24 flex">
            <div className="flex-1 w-full rounded-3xl border border-border/60 bg-sidebar/40 backdrop-blur-xl p-6 md:p-8">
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

