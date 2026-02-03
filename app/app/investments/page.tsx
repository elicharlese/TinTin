"use client"

import dynamic from "next/dynamic"
import AppLayout from "@/components/app-layout"

const InvestmentsPage = dynamic(
  () => import("@/components/pages/investments-page").then((mod) => mod.InvestmentsPage),
  {
    ssr: false,
    loading: () => null,
  },
)

export default function AppInvestmentsPage() {
  return (
    <AppLayout>
      <InvestmentsPage />
    </AppLayout>
  )
}
