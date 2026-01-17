"use client"

import React, { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Smartphone, Monitor, Apple, Globe, Bell, CheckCircle, Clock, Download } from "lucide-react"
import { LandingNav } from "@/components/landing/landing-nav"
import LandingFooter from "@/components/landing/landing-footer"
import { useToast } from "@/hooks/use-toast"

export default function DownloadsPage() {
  const [email, setEmail] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))

    toast({
      title: "You're on the list!",
      description: "We'll notify you when our mobile and desktop apps are ready.",
    })

    setEmail("")
    setIsSubmitting(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/80 flex flex-col">
      <LandingNav className="sticky top-0 z-40 border-b border-white/10 bg-background/80 backdrop-blur-xl" />
      <main className="flex-1">
        <section className="container mx-auto px-4 py-16 md:py-24 space-y-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Download TinTin</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Take your financial management anywhere with our native mobile and desktop applications
            </p>
            <Badge variant="secondary" className="text-sm px-4 py-2">
              <Clock className="mr-2 h-4 w-4" />
              Coming Soon
            </Badge>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {/* Mobile Apps */}
            <Card className="relative overflow-hidden">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <Smartphone className="h-8 w-8 text-primary" />
                </div>
                <CardTitle>Mobile Apps</CardTitle>
                <CardDescription>iOS & Android</CardDescription>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Apple className="h-4 w-4" />
                    <span>iOS App Store</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Globe className="h-4 w-4" />
                    <span>Google Play Store</span>
                  </div>
                </div>
                <Button disabled className="w-full" variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  Coming Soon
                </Button>
              </CardContent>
            </Card>

            {/* Desktop Apps */}
            <Card className="relative overflow-hidden">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <Monitor className="h-8 w-8 text-primary" />
                </div>
                <CardTitle>Desktop Apps</CardTitle>
                <CardDescription>macOS & Windows</CardDescription>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Apple className="h-4 w-4" />
                    <span>macOS</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Monitor className="h-4 w-4" />
                    <span>Windows</span>
                  </div>
                </div>
                <Button disabled className="w-full" variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  Coming Soon
                </Button>
              </CardContent>
            </Card>

            {/* Web App */}
            <Card className="relative overflow-hidden border-primary/50 bg-primary/5">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/20">
                  <Globe className="h-8 w-8 text-primary" />
                </div>
                <CardTitle>Web App</CardTitle>
                <CardDescription>Available Now</CardDescription>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <div className="flex items-center justify-center gap-2 text-sm text-green-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Ready to use</span>
                </div>
                <Button asChild className="w-full">
                  <Link href="/dashboard">
                    <ArrowRight className="mr-2 h-4 w-4" />
                    Launch Web App
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Features Preview */}
          <Card>
            <CardHeader>
              <CardTitle>What to Expect</CardTitle>
              <CardDescription>
                Our mobile and desktop apps will include all the powerful features you love from the web version
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-medium">Family Member Management</div>
                      <div className="text-sm text-muted-foreground">Organize and track finances for your entire family</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-medium">Shared Budgeting</div>
                      <div className="text-sm text-muted-foreground">Collaborative budget tracking and goal setting</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-medium">Transaction History</div>
                      <div className="text-sm text-muted-foreground">Complete transaction tracking with advanced search</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-medium">Goal Tracking</div>
                      <div className="text-sm text-muted-foreground">Visual progress tracking for financial goals</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-medium">Drag-and-Drop Organization</div>
                      <div className="text-sm text-muted-foreground">Intuitive organization with smooth drag-and-drop</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-medium">Offline Support</div>
                      <div className="text-sm text-muted-foreground">Access your data even without internet connection</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notification Signup */}
          <Card>
            <CardHeader className="text-center">
              <CardTitle>Get Notified When Apps Launch</CardTitle>
              <CardDescription>
                Be the first to know when our mobile and desktop apps are available for download
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="max-w-md mx-auto space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Clock className="mr-2 h-4 w-4 animate-spin" />
                      Subscribing...
                    </>
                  ) : (
                    <>
                      <Bell className="mr-2 h-4 w-4" />
                      Notify Me When Ready
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Back to Features */}
          <div className="text-center">
            <p className="text-muted-foreground mb-4">
              Want to learn more about our features?
            </p>
            <Button asChild variant="outline">
              <Link href="/features">
                <ArrowRight className="mr-2 h-4 w-4" />
                Explore Features
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <LandingFooter />
    </div>
  )
}