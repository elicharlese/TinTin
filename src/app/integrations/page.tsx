"use client"

import AppLayout from "@/components/app-layout"
import AutomationSettings from "@/components/integrations/automation-settings"

export default function IntegrationsIndexPage() {
  return (
    <AppLayout>
      <div className="p-6 space-y-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Integrations</h1>
            <p className="text-muted-foreground">Connect TinTin to external services and automation.</p>
          </div>
        </div>
        <section className="space-y-6">
          <AutomationSettings />
        </section>
      </div>
    </AppLayout>
  )
}
