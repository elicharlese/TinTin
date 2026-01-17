"use client"

import dynamic from "next/dynamic"

const InvestmentsPage = dynamic(
  () => import("@/components/pages/investments-page").then((mod) => mod.InvestmentsPage),
  {
    ssr: false,
    loading: () => null,
  },
)

export default function AppInvestmentsPage() {
  return <InvestmentsPage />
}
