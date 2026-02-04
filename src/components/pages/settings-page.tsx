"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useBudgetStore, type UserSettings } from "@/hooks/use-budget-store"
import { toast } from "@/components/ui/use-toast"
import { Gauge, Layout, Database, Shield, CreditCard, RefreshCw, Trash2, Upload } from "lucide-react"

export function SettingsPage() {
  const { settings, updateSettings, accounts } = useBudgetStore()
  const { exportData, importData, resetData } = useBudgetStore()
  const [isLoading, setIsLoading] = useState(false)
  const [localSettings, setLocalSettings] = useState<UserSettings>(settings)
  const [activeTab, setActiveTab] = useState<"general" | "display" | "data">("general")
  const [importPayload, setImportPayload] = useState("")
  const [resetDialogOpen, setResetDialogOpen] = useState(false)

  useEffect(() => {
    setLocalSettings(settings)
  }, [settings])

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
    <div className="min-h-full w-full bg-gradient-to-b from-background via-background to-background/60 px-4 py-6 md:px-10 md:py-10">
      <div className="mx-auto w-full max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-3 xl:gap-10">
          {/* Left nav card */}
          <Card className="lg:col-span-1 rounded-xl border border-border/40 bg-card/40 p-7 md:p-8 shadow-sm">
            <CardHeader className="p-0 mb-6 space-y-3">
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Workspace</p>
              <CardTitle className="text-2xl">Settings</CardTitle>
              <CardDescription>Configure foundational preferences.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 space-y-6">
              <div className="space-y-3">
                <button
                  className={`w-full justify-start rounded-lg px-6 py-3.5 text-left font-medium transition-colors border ${
                    activeTab === "general"
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "border-border/40 text-muted-foreground hover:border-primary/30 hover:bg-primary/5"
                  }`}
                  onClick={() => setActiveTab("general")}
                  aria-pressed={activeTab === "general"}
                >
                  <div className="flex items-center gap-2">
                    <Gauge className="h-4 w-4" />
                    General
                  </div>
                </button>
                <button
                  className={`w-full justify-start rounded-lg px-6 py-3.5 text-left font-medium transition-colors border ${
                    activeTab === "display"
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "border-border/40 text-muted-foreground hover:border-primary/30 hover:bg-primary/5"
                  }`}
                  onClick={() => setActiveTab("display")}
                  aria-pressed={activeTab === "display"}
                >
                  <div className="flex items-center gap-2">
                    <Layout className="h-4 w-4" />
                    Display
                  </div>
                </button>
                <button
                  className={`w-full justify-start rounded-lg px-6 py-3.5 text-left font-medium transition-colors border ${
                    activeTab === "data"
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "border-border/40 text-muted-foreground hover:border-primary/30 hover:bg-primary/5"
                  }`}
                  onClick={() => setActiveTab("data")}
                  aria-pressed={activeTab === "data"}
                >
                  <div className="flex items-center gap-2">
                    <Database className="h-4 w-4" />
                    Data Management
                  </div>
                </button>
              </div>

              <Separator className="border-border/40" />

              <div className="rounded-lg border border-border/40 bg-background/50 p-5 text-sm text-muted-foreground">
                <div className="flex items-center gap-3.5 text-foreground">
                  <Database className="h-4 w-4" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Quick menu</p>
                    <p className="text-xs text-muted-foreground/80">Data Management</p>
                  </div>
                </div>
                <div className="mt-5 space-y-3.5">
                  <button className="flex w-full items-center justify-between gap-4 rounded-lg border border-transparent px-6 py-3.5 text-left transition-colors hover:border-border hover:bg-background">
                    <span className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4" /> Billing & Plan
                    </span>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">Soon</span>
                  </button>
                  <button className="flex w-full items-center justify-between gap-4 rounded-lg border border-transparent px-6 py-3.5 text-left transition-colors hover:border-border hover:bg-background">
                    <span className="flex items-center gap-2">
                      <Shield className="h-4 w-4" /> Security & Access
                    </span>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">Soon</span>
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Right content */}
          <div className="lg:col-span-2 space-y-6">
            {activeTab === "general" && (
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
            )}

            {activeTab === "display" && (
              <Card className="border border-border/50 bg-card/90 shadow-lg shadow-black/5">
                <CardHeader>
                  <CardTitle>Display Preferences</CardTitle>
                  <CardDescription>Control how TinTin looks and what information you surface.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Theme</Label>
                      <Select
                        value={localSettings.theme}
                        onValueChange={(value: "light" | "dark" | "system") => handleSettingChange("theme", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select theme" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="light">Light</SelectItem>
                          <SelectItem value="dark">Dark</SelectItem>
                          <SelectItem value="system">System</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Density</Label>
                      <Select
                        value={localSettings.fontSize}
                        onValueChange={(value: "small" | "medium" | "large") => handleSettingChange("fontSize", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select density" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="small">Compact</SelectItem>
                          <SelectItem value="medium">Comfortable</SelectItem>
                          <SelectItem value="large">Spacious</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-border/50 px-4 py-3">
                      <div>
                        <Label className="text-sm">Compact Mode</Label>
                        <p className="text-xs text-muted-foreground">Tighter spacing across lists and tables.</p>
                      </div>
                      <Switch
                        checked={localSettings.compactMode}
                        onCheckedChange={(checked) => handleSettingChange("compactMode", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-border/50 px-4 py-3">
                      <div>
                        <Label className="text-sm">Animations</Label>
                        <p className="text-xs text-muted-foreground">Turn on/off micro-interactions.</p>
                      </div>
                      <Switch
                        checked={localSettings.animationsEnabled}
                        onCheckedChange={(checked) => handleSettingChange("animationsEnabled", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-border/50 px-4 py-3">
                      <div>
                        <Label className="text-sm">Hide Zero-Amount Transactions</Label>
                        <p className="text-xs text-muted-foreground">Keep lists clean by hiding empty activity.</p>
                      </div>
                      <Switch
                        checked={localSettings.hideZeroTransactions}
                        onCheckedChange={(checked) => handleSettingChange("hideZeroTransactions", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-border/50 px-4 py-3">
                      <div>
                        <Label className="text-sm">Show Running Balance</Label>
                        <p className="text-xs text-muted-foreground">Display a running total in transaction lists.</p>
                      </div>
                      <Switch
                        checked={localSettings.showRunningBalance}
                        onCheckedChange={(checked) => handleSettingChange("showRunningBalance", checked)}
                      />
                    </div>
                  </div>

                  <Button type="button" className="w-full" onClick={handleSettingsUpdate} disabled={isLoading}>
                    {isLoading ? "Saving..." : "Save Display Preferences"}
                  </Button>
                </CardContent>
              </Card>
            )}

            {activeTab === "data" && (
              <Card className="border border-border/50 bg-card/90 shadow-lg shadow-black/5">
                <CardHeader>
                  <CardTitle>Data Management</CardTitle>
                  <CardDescription>Export, import, or reset workspace data.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 text-sm text-muted-foreground">
                  <div className="rounded-2xl border border-border/50 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-foreground">
                      <RefreshCw className="h-4 w-4" />
                      <div>
                        <p className="font-medium text-sm">Export Workspace Data</p>
                        <p className="text-xs text-muted-foreground">Download a JSON snapshot of your data.</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => {
                        const exported = exportData()
                        const blob = new Blob([exported], { type: "application/json" })
                        const url = URL.createObjectURL(blob)
                        const a = document.createElement("a")
                        a.href = url
                        a.download = "tintin-data.json"
                        a.click()
                        URL.revokeObjectURL(url)
                        toast({ title: "Exported", description: "Your data snapshot has been downloaded." })
                      }}
                    >
                      Export Data
                    </Button>
                  </div>

                  <div className="rounded-2xl border border-border/50 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-foreground">
                      <Upload className="h-4 w-4" />
                      <div>
                        <p className="font-medium text-sm">Import JSON</p>
                        <p className="text-xs text-muted-foreground">Paste JSON and import to restore data.</p>
                      </div>
                    </div>
                    <Textarea
                      value={importPayload}
                      onChange={(e) => setImportPayload(e.target.value)}
                      rows={4}
                      placeholder={'{ "accounts": [], "transactions": [] }'}
                    />
                    <Button
                      variant="outline"
                      onClick={() => {
                        const ok = importData(importPayload)
                        toast({
                          title: ok ? "Imported" : "Import failed",
                          description: ok ? "Data has been imported." : "Please check the JSON format.",
                          variant: ok ? "default" : "destructive",
                        })
                      }}
                    >
                      Import Data
                    </Button>
                  </div>

                  <div className="rounded-2xl border border-destructive/50 bg-destructive/5 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-destructive">
                      <Trash2 className="h-4 w-4" />
                      <p className="font-medium text-sm">Danger Zone</p>
                    </div>
                    <p className="text-xs text-muted-foreground">This will reset all data in your workspace.</p>
                    <Button
                      variant="destructive"
                      onClick={() => setResetDialogOpen(true)}
                    >
                      Reset Workspace
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset all workspace data?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">This cannot be undone. All local data will be cleared.</p>
          <DialogFooter className="justify-end gap-2">
            <Button variant="outline" onClick={() => setResetDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                resetData()
                setResetDialogOpen(false)
                toast({ title: "Data reset", description: "Workspace data has been cleared." })
              }}
            >
              Reset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
