"use client"

import AppLayout from "@/components/app-layout"
import { IposPage } from "@/components/pages/ipos-page"
import { ProRequired } from "@/components/pro-required"

export default function Ipos() {
  return (
    <AppLayout>
      <ProRequired feature="IPO monitoring">
        <IposPage />
      </ProRequired>
    </AppLayout>
  )
}
