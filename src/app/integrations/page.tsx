"use client"

import AppLayout from "@/components/app-layout"
import AutomationSettings from "@/components/integrations/automation-settings"

export default function IntegrationsIndexPage() {
  return (
    <AppLayout>
      <div className="p-6 space-y-8">
        <section className="space-y-6">
          <AutomationSettings />
        </section>
      </div>
    </AppLayout>
  )
}
