"use client"

import AppLayout from "@/components/app-layout"
import { FundingPage } from "@/components/pages/funding-page"
import { ProRequired } from "@/components/pro-required"

export const dynamic = 'force-dynamic'

export default function Funding() {
  return (
    <AppLayout>
      <ProRequired feature="funding and investment tracking">
        <FundingPage />
      </ProRequired>
    </AppLayout>
  )
}
