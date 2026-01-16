"use client"

import AppLayout from "@/components/app-layout"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import MonarchDashboard from "@/components/integrations/monarch-dashboard"
import AutomationSettings from "@/components/integrations/automation-settings"

export default function IntegrationsIndexPage() {
  return (
    <AppLayout>
      <div className="p-6 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Integrations</h1>
            <p className="text-muted-foreground">Connect TinTin to external services and automation.</p>
          </div>
        </div>

        <Tabs defaultValue="monarch" className="space-y-6">
          <TabsList>
            <TabsTrigger value="monarch">Monarch</TabsTrigger>
            <TabsTrigger value="automation">Automation</TabsTrigger>
          </TabsList>

          <TabsContent value="monarch" className="space-y-6">
            <MonarchDashboard />
          </TabsContent>

          <TabsContent value="automation" className="space-y-6">
            <AutomationSettings />
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  )
}
