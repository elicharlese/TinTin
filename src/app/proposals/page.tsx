"use client"

import AppLayout from "@/components/app-layout"
import { ProposalsPage } from "@/components/pages/proposals-page"
import { ProRequired } from "@/components/pro-required"

export default function Proposals() {
  return (
    <AppLayout>
      <ProRequired feature="proposal management">
        <ProposalsPage />
      </ProRequired>
    </AppLayout>
  )
}
