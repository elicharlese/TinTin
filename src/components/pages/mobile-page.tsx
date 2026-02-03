"use client"

import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Smartphone, Bell, Sparkles, Download, Shield, Wifi } from "lucide-react"

const mobileHighlights = [
  "Offline-first mode for on-the-go sync",
  "Biometric sign-in and quick actions",
  "Spending alerts and smart nudges",
  "Widgets for balances and goals",
]

const platforms = [
  { name: "iOS", status: "Beta" },
  { name: "Android", status: "Preview" },
]

export function MobilePage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8 md:px-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <Smartphone className="h-4 w-4" /> Mobile App
        </div>
        <h1 className="text-3xl font-semibold">Mobile App</h1>
        <p className="text-sm text-muted-foreground">
          Your mobile experience is on the way. Get updates, preview the UI, and join the beta. All styling adapts to your current theme.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-border/60 bg-card/60 backdrop-blur">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" /> What to expect
            </CardTitle>
            <CardDescription>Modern, fast, and offline-friendly.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {mobileHighlights.map((item) => (
              <div key={item} className="flex items-start gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-primary" />
                <span>{item}</span>
              </div>
            ))}
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="gap-1">
                <Shield className="h-3 w-3" /> Biometric-ready
              </Badge>
              <Badge variant="outline" className="gap-1">
                <Wifi className="h-3 w-3" /> Sync on demand
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/60 backdrop-blur">
          <CardHeader>
            <CardTitle>Join the beta</CardTitle>
            <CardDescription>Get notified when test builds drop.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input placeholder="you@example.com" className="flex-1" />
              <Button className="gap-2" type="button">
                <Bell className="h-4 w-4" /> Notify me
              </Button>
            </div>
            <div className="space-y-2 text-sm text-muted-foreground">
              {platforms.map((p) => (
                <div key={p.name} className="flex items-center justify-between rounded-md border border-border/40 bg-muted/40 px-3 py-2">
                  <span>{p.name}</span>
                  <Badge variant="secondary">{p.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/60 bg-card/60 backdrop-blur">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-4 w-4 text-primary" /> Preview builds
          </CardTitle>
          <CardDescription>Grab the latest mobile preview packages.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Button variant="outline" className="justify-between">
            <span>iOS (TestFlight)</span>
            <Badge variant="outline">soon</Badge>
          </Button>
          <Button variant="outline" className="justify-between">
            <span>Android (APK)</span>
            <Badge variant="outline">preview</Badge>
          </Button>
          <Button variant="outline" className="justify-between">
            <span>PWA</span>
            <Badge variant="outline">beta</Badge>
          </Button>
        </CardContent>
      </Card>

      <Separator />

      <div className="flex flex-col gap-3 rounded-2xl border border-border/50 bg-muted/30 px-4 py-5 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-medium text-foreground">Want early access?</p>
          <p>Switch themes anytime to see how the mobile UI adapts automatically.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">Preview</Button>
          <Button size="sm" className="gap-1">
            <Sparkles className="h-4 w-4" /> Request access
          </Button>
        </div>
      </div>
    </div>
  )
}
