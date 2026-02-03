"use client"

import dynamic from "next/dynamic"
import AppLayout from "@/components/app-layout"

const DesktopPage = dynamic(
  () => import("@/components/pages/desktop-page").then((mod) => mod.DesktopPage),
  {
    ssr: false,
    loading: () => null,
  },
)

export default function AppDesktopPage() {
  return (
    <AppLayout>
      <DesktopPage />
    </AppLayout>
  )
}
