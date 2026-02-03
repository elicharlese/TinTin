"use client"

import dynamic from "next/dynamic"
import AppLayout from "@/components/app-layout"

const MobilePage = dynamic(
  () => import("@/components/pages/mobile-page").then((mod) => mod.MobilePage),
  {
    ssr: false,
    loading: () => null,
  },
)

export default function AppMobilePage() {
  return (
    <AppLayout>
      <MobilePage />
    </AppLayout>
  )
}
