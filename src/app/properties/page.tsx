"use client"

import AppLayout from "@/components/app-layout"
import { PropertiesPage } from "@/components/pages/properties-page"

export default function PropertiesRoutePage() {
  return (
    <AppLayout>
      <div className="p-6 pt-8">
        <PropertiesPage />
      </div>
    </AppLayout>
  )
}
