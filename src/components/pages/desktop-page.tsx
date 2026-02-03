import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CheckCircle2, Info, Monitor, Shield, Zap } from "lucide-react"

const featureList = [
  "Advanced analytics & reporting",
  "Multi-window workspace",
  "Keyboard shortcuts",
  "Offline-ready data snapshots",
  "High-res charts",
]

const requirements = [
  "Windows 10/11, macOS 12+, or Linux (Ubuntu 22.04+)",
  "8GB RAM (16GB recommended)",
  "2GB free storage",
  "Internet connection for sync",
]

const releases = [
  { platform: "Windows", version: "v1.4.0", color: "bg-blue-600 hover:bg-blue-500" },
  { platform: "macOS", version: "v1.4.0", color: "bg-slate-700 hover:bg-slate-600" },
  { platform: "Linux", version: "v1.4.0", color: "bg-orange-600 hover:bg-orange-500" },
]

export const DesktopPage: React.FC = () => {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 md:px-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <Monitor className="h-4 w-4" /> Desktop Application
        </div>
        <h1 className="text-3xl font-semibold">Desktop Application</h1>
        <p className="text-sm text-muted-foreground">
          Optimized for deep dives: multi-window layouts, keyboard shortcuts, and high-resolution charts that respect your current theme.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="border-border/60 bg-card/60 backdrop-blur">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" /> Key Features
            </CardTitle>
            <CardDescription>Everything you need for heavy workflows.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {featureList.map((item) => (
              <div key={item} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                <span>{item}</span>
              </div>
            ))}
            <div className="flex items-center gap-2 rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
              <Shield className="h-3.5 w-3.5" /> End-to-end encrypted sync for linked accounts.
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/60 backdrop-blur">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-4 w-4 text-primary" /> System Requirements
            </CardTitle>
            <CardDescription>Confirm compatibility before installing.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {requirements.map((item) => (
              <div key={item} className="flex items-start gap-2">
                <span className="mt-0.5 h-2 w-2 rounded-full bg-primary" />
                <span>{item}</span>
              </div>
            ))}
            <Separator className="my-3" />
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Universal Installer</Badge>
              <Badge variant="outline">Auto-updates</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/60 backdrop-blur">
          <CardHeader>
            <CardTitle>Download</CardTitle>
            <CardDescription>Latest stable builds, theme-aware UI out of the box.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {releases.map((release) => (
              <Button
                key={release.platform}
                className={`w-full justify-between ${release.color}`}
              >
                <span>{`Download for ${release.platform}`}</span>
                <Badge variant="secondary" className="bg-black/20 text-white">
                  {release.version}
                </Badge>
              </Button>
            ))}
            <p className="text-xs text-muted-foreground">
              Looking for the beta channel? Switch to “Default” theme to preview upcoming UI tweaks in real time.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
