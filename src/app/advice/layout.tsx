import type React from "react"
import type { Metadata } from "next"
import AppLayout from "@/components/app-layout"
import { Toaster } from "@/components/ui/toaster"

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
    <AppLayout>
      <div className="min-h-full">{children}</div>
      <Toaster />
    </AppLayout>
  )
}