"use client"

import AppLayout from "@/components/app-layout"
import { PipelinesPage } from "@/components/pages/pipelines-page"
import { ProRequired } from "@/components/pro-required"

export default function Pipelines() {
  return (
    <AppLayout>
      <ProRequired feature="pipeline analytics">
        <PipelinesPage />
      </ProRequired>
    </AppLayout>
  )
}
