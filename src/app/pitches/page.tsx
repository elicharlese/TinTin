"use client"

import AppLayout from "@/components/app-layout"
import { PitchesPage } from "@/components/pages/pitches-page"
import { ProRequired } from "@/components/pro-required"

export default function Pitches() {
  return (
    <AppLayout>
      <ProRequired feature="pitch deck creation">
        <PitchesPage />
      </ProRequired>
    </AppLayout>
  )
}
