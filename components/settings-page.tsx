"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { useBudgetStore, type UserSettings } from "@/hooks/use-budget-store"
import { toast } from "@/components/ui/use-toast"
import { DataExportImport } from "@/components/data-export-import"
import { Gauge, Layout, Database } from "lucide-react"

export function SettingsPage() {
  const { settings, updateSettings, accounts } = useBudgetStore()
  const [isLoading, setIsLoading] = useState(false)
  const [localSettings, setLocalSettings] = useState<UserSettings>(settings)

  // Handle settings update
  const handleSettingsUpdate = (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Update settings
    updateSettings(localSettings)

    // Simulate API call delay
    setTimeout(() => {
      setIsLoading(false)
      toast({
        title: "Settings updated",
        description: "Your settings have been updated successfully",
      })
    }, 500)
  }

  // Handle setting change
  const handleSettingChange = <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    setLocalSettings({
      ...localSettings,
      [key]: value,
    })
  }

  return (
    <div className="min-h-full w-full bg-gradient-to-b from-background via-background to-background/60 p-6 md:p-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <div className="flex flex-col gap-6 rounded-[24px] bg-transparent p-4 md:p-6 lg:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-wide text-muted-foreground">Workspace Preferences</p>
              <h1 className="mt-2 text-3xl font-semibold">Settings</h1>
              <p className="mt-2 text-muted-foreground">
                Tune TinTin to match the way you work—currency, defaults, theme, and more.
              </p>
            </div>
          </div>
        </div>

        <Tabs defaultValue="general" className="w-full">
          <TabsList className="flex w-full gap-3 overflow-x-auto rounded-full bg-muted/70 p-1 text-sm font-medium">
            <TabsTrigger className="flex-1 rounded-full px-4 py-2" value="general">
              <Gauge className="mr-2 h-4 w-4" />
              General
            </TabsTrigger>
            <TabsTrigger className="flex-1 rounded-full px-4 py-2" value="display">
              <Layout className="mr-2 h-4 w-4" />
              Display
            </TabsTrigger>
            <TabsTrigger className="flex-1 rounded-full px-4 py-2" value="data">
              <Database className="mr-2 h-4 w-4" />
              Data Management
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="pt-6">
            <Card className="border border-border/50 bg-card/90 shadow-lg shadow-black/5">
              <CardHeader>
                <CardTitle>General Settings</CardTitle>
                <CardDescription>Configure foundational preferences for your workspace.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSettingsUpdate} className="space-y-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="currency">Currency</Label>
                      <Select
                        value={localSettings.currency}
                        onValueChange={(value) => handleSettingChange("currency", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select currency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="USD">US Dollar ($)</SelectItem>
                          <SelectItem value="EUR">Euro (€)</SelectItem>
                          <SelectItem value="GBP">British Pound (£)</SelectItem>
                          <SelectItem value="JPY">Japanese Yen (¥)</SelectItem>
                          <SelectItem value="CAD">Canadian Dollar (C$)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="dateFormat">Date Format</Label>
                      <Select
                        value={localSettings.dateFormat}
                        onValueChange={(value) => handleSettingChange("dateFormat", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select date format" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="MM/dd/yyyy">MM/DD/YYYY (US)</SelectItem>
                          <SelectItem value="dd/MM/yyyy">DD/MM/YYYY (UK/EU)</SelectItem>
                          <SelectItem value="yyyy-MM-dd">YYYY-MM-DD (ISO)</SelectItem>
                          <SelectItem value="MMMM d, yyyy">Month D, YYYY (Long)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="defaultAccount">Default Account</Label>
                      <Select
                        value={localSettings.defaultAccount || ""}
                        onValueChange={(value) => handleSettingChange("defaultAccount", value || null)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select default account" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">No Default</SelectItem>
                          {accounts.map((account) => (
                            <SelectItem key={account.id} value={account.id}>
                              {account.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="defaultView">Default View</Label>
                      <Select
                        value={localSettings.defaultView}
                        onValueChange={(value: "transactions" | "dashboard" | "reports") =>
                          handleSettingChange("defaultView", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select default view" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="dashboard">Dashboard</SelectItem>
                          <SelectItem value="transactions">Transactions</SelectItem>
                          <SelectItem value="reports">Reports</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "Saving..." : "Save Changes"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="display" className="pt-6">
            <Card className="border border-border/50 bg-card/90 shadow-lg shadow-black/5">
              <CardHeader>
                <CardTitle>Display Preferences</CardTitle>
                <CardDescription>Control how TinTin looks and what information you surface.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSettingsUpdate} className="space-y-6">
                  <div className="space-y-4 rounded-3xl border border-border/60 bg-background/50 p-4">
                    <div className="flex flex-col gap-2 border-b border-border/50 pb-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <Label className="cursor-pointer text-base">Theme</Label>
                        <p className="text-sm text-muted-foreground">
                          Choose between light, dark, or sync with your system preference.
                        </p>
                      </div>
                      <Select
                        value={localSettings.theme}
                        onValueChange={(value: "light" | "dark" | "system") => handleSettingChange("theme", value)}
                      >
                        <SelectTrigger className="md:w-[220px]">
                          <SelectValue placeholder="Select theme" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="light">Light</SelectItem>
                          <SelectItem value="dark">Dark</SelectItem>
                          <SelectItem value="system">System</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex flex-col gap-2 border-b border-border/50 pb-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <Label htmlFor="hideZeroTransactions" className="cursor-pointer text-base">
                          Hide Zero-Amount Transactions
                        </Label>
                        <p className="text-sm text-muted-foreground">Keep long lists tidy by hiding empty activity.</p>
                      </div>
                      <Switch
                        id="hideZeroTransactions"
                        checked={localSettings.hideZeroTransactions}
                        onCheckedChange={(checked) => handleSettingChange("hideZeroTransactions", checked)}
                      />
                    </div>

                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                      <div>
                        <Label htmlFor="showRunningBalance" className="cursor-pointer text-base">
                          Show Running Balance
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Display a running total next to each transaction line.
                        </p>
                      </div>
                      <Switch
                        id="showRunningBalance"
                        checked={localSettings.showRunningBalance}
                        onCheckedChange={(checked) => handleSettingChange("showRunningBalance", checked)}
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "Saving..." : "Save Display Settings"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="data" className="pt-6">
            <Card className="border border-border/50 bg-card/90 shadow-lg shadow-black/5">
              <CardHeader>
                <CardTitle>Data Management</CardTitle>
                <CardDescription>Export snapshots, re-import backups, or reset your workspace.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="rounded-3xl border border-border/60 bg-background/40 p-4">
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Backup & Restore</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Export your current data or import a JSON backup created earlier.
                  </p>
                  <div className="mt-4">
                    <DataExportImport />
                  </div>
                </div>

                <div className="rounded-3xl border border-destructive/50 bg-destructive/5 p-4">
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-destructive">Danger Zone</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    This action permanently deletes all data—there is no undo.
                  </p>
                  <Button
                    className="mt-4"
                    variant="destructive"
                    onClick={() => {
                      if (confirm("Are you sure you want to reset all data? This action cannot be undone.")) {
                        useBudgetStore.getState().resetData()
                        toast({
                          title: "Data reset",
                          description: "All data has been reset to defaults",
                        })
                      }
                    }}
                  >
                    Reset All Data
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

