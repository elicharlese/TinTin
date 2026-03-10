"use client"

import type React from "react"
import dynamic from "next/dynamic"
import { BottomQuickNav } from "@/components/BottomQuickNav"
import { SidebarProvider } from "@/hooks/use-sidebar-context"
import { Header } from "@/components/header"

function SidebarSkeleton() {
  return (
    <div className="hidden h-screen w-64 shrink-0 flex-col gap-4 bg-sidebar px-4 py-6 md:flex">
      <div className="h-6 w-28 animate-pulse rounded bg-muted" />
      <div className="space-y-3">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="h-4 w-full animate-pulse rounded bg-muted/80" />
        ))}
      </div>
    </div>
  )
}

const Sidebar = dynamic(() => import("@/components/sidebar"), {
  ssr: false,
  loading: () => <SidebarSkeleton />,
})

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden">
          <Header />
          <div className="flex-1 overflow-auto pb-20 sm:pb-24 pt-0 hide-scrollbar">
            <div className="w-full min-h-full bg-sidebar">{children}</div>
          </div>
        </main>
      </div>
      <BottomQuickNav />
    </SidebarProvider>
  )
}

