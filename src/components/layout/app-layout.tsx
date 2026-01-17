"use client"

import type React from "react"
import { BottomQuickNav } from "@/components/BottomQuickNav"

import { useEffect, useState } from "react"
import Sidebar from "@/components/sidebar"
import { SidebarProvider } from "@/hooks/use-sidebar-context"
import { Header } from "@/components/header"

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
          <div className="flex-1 overflow-auto pb-24 pt-0 hide-scrollbar">
            <div className="w-full min-h-full bg-sidebar">{children}</div>
          </div>
        </main>
      </div>
      <BottomQuickNav />
    </SidebarProvider>
  )
}

