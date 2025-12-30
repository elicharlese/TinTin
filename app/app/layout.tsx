import type React from "react"
import type { Metadata } from "next"
import ClientAppLayout from "./ClientAppLayout"

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your TinTin dashboard for tracking balances, spending, investments, and recent activity at a glance.",
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <ClientAppLayout>{children}</ClientAppLayout>
}

